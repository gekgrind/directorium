"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, SelectiveBloom } from "@react-three/postprocessing";
import {
  Group,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from "three";
import type { BrainId } from "@/lib/directorium/board-types";
import { boardStore } from "@/lib/directorium/board-store";
import { CORE_POSITION } from "@/lib/directorium/scene-layout";
import { SEMANTIC } from "@/lib/directorium/tokens";
import {
  useBoardroomModel,
  type InstancedPart,
  type MemberParts,
} from "./useBoardroomModel";
import { appearanceFor, BRAIN_BASE, STRUCTURE_BASE } from "./materials";

/**
 * Frame-rate independent exponential smoothing — the curve maath's `damp`
 * uses, inlined so the scene takes no dependency that is currently only
 * present transitively through drei.
 */
const damp = (current: number, target: number, lambda: number, dt: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));

/** Authored framing: perspective, slight 3/4 elevation, no free orbit. */
const CAMERA_TARGET = new Vector3(0, 0.15, CORE_POSITION[2]);
const CAMERA_BASE = new Vector3(0, 1.35, CORE_POSITION[2] + 7.1);
/** Parallax travel is capped at 4 degrees. */
const MAX_PARALLAX = (4 * Math.PI) / 180;

function CameraRig() {
  const { camera } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    camera.position.copy(CAMERA_BASE);
    camera.lookAt(CAMERA_TARGET);
  }, [camera]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const reduced = boardStore.getState().reducedMotion;
    const targetX = reduced ? 0 : pointer.current.x * MAX_PARALLAX;
    const targetY = reduced ? 0 : -pointer.current.y * MAX_PARALLAX;

    current.current.x = damp(current.current.x, targetX, 3, dt);
    current.current.y = damp(current.current.y, targetY, 3, dt);

    const offset = CAMERA_BASE.clone().sub(CAMERA_TARGET);
    const radius = offset.length();
    const yaw = Math.atan2(offset.x, offset.z) + current.current.x;
    const pitch = Math.asin(offset.y / radius) + current.current.y;
    const cosPitch = Math.cos(pitch);

    camera.position.set(
      CAMERA_TARGET.x + radius * cosPitch * Math.sin(yaw),
      CAMERA_TARGET.y + radius * Math.sin(pitch),
      CAMERA_TARGET.z + radius * cosPitch * Math.cos(yaw),
    );
    camera.lookAt(CAMERA_TARGET);
  });

  return null;
}

/** Applies instance matrices once the InstancedMesh exists. */
function useInstanceMatrices(
  ref: React.RefObject<InstancedMesh | null>,
  part: InstancedPart,
) {
  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    part.matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [ref, part]);
}

/** The 17x repeated plinth pieces, drawn once per distinct geometry. */
function PlinthPart({ part }: { part: InstancedPart }) {
  const ref = useRef<InstancedMesh>(null);
  useInstanceMatrices(ref, part);

  return (
    <instancedMesh
      ref={ref}
      args={[part.geometry, undefined, Math.max(part.matrices.length, 1)]}
      frustumCulled={false}
    >
      <meshStandardMaterial
        color={STRUCTURE_BASE}
        roughness={0.7}
        metalness={0.35}
      />
    </instancedMesh>
  );
}

function MemberNode({
  member,
  register,
}: {
  member: MemberParts;
  register: (id: BrainId, object: Object3D | null) => void;
}) {
  const brainRef = useRef<Mesh>(null);
  const swirlRef = useRef<InstancedMesh>(null);
  const swirlGroupRef = useRef<Group>(null);
  const brainMatRef = useRef<MeshStandardMaterial>(null);
  const swirlMatRef = useRef<MeshStandardMaterial>(null);
  const smoothed = useRef({ intensity: 0, r: 0, g: 0, b: 0 });

  useInstanceMatrices(swirlRef, member.swirl);

  useEffect(() => {
    register(member.id, brainRef.current);
    return () => register(member.id, null);
  }, [member.id, register]);

  useFrame((state, delta) => {
    const brainMat = brainMatRef.current;
    const swirlMat = swirlMatRef.current;
    if (!brainMat || !swirlMat) return;

    const dt = Math.min(delta, 0.1);
    const ui = boardStore.getState();
    const look = appearanceFor(member.id, ui.nodeStates[member.id]);

    // Selection de-emphasis: the chosen node holds full strength, the rest
    // recede rather than disappear.
    const selected = ui.selected;
    const isSelected =
      selected?.kind === "brain" && selected.brainId === member.id;
    const emphasis = !selected || isSelected ? 1 : 0.32;

    const pulse =
      ui.reducedMotion || look.pulseHz === 0
        ? 0
        : (Math.sin(state.clock.elapsedTime * look.pulseHz * Math.PI * 2) *
            0.5 +
            0.5) *
          look.pulseDepth;

    const s = smoothed.current;
    s.intensity = damp(
      s.intensity,
      (look.emissiveIntensity + pulse) * emphasis,
      4,
      dt,
    );
    s.r = damp(s.r, look.emissive.r, 4, dt);
    s.g = damp(s.g, look.emissive.g, 4, dt);
    s.b = damp(s.b, look.emissive.b, 4, dt);

    brainMat.emissive.setRGB(s.r, s.g, s.b);
    brainMat.emissiveIntensity = s.intensity;
    swirlMat.emissive.setRGB(s.r, s.g, s.b);
    swirlMat.emissiveIntensity = s.intensity * 1.25;
    swirlMat.opacity = 0.55 + 0.35 * emphasis;

    const group = swirlGroupRef.current;
    if (group && !ui.reducedMotion) {
      // Noise-perturbed drift so the swirl never reads as a fixed-rate spin.
      const t = state.clock.elapsedTime;
      group.rotation.z +=
        dt * (0.05 + 0.03 * Math.sin(t * 0.31 + member.id.length));
    }
  });

  return (
    <group
      position={member.position}
      quaternion={member.quaternion}
      scale={member.scale}
    >
      <mesh
        ref={brainRef}
        geometry={member.brain.geometry}
        matrixAutoUpdate={false}
        onUpdate={(self) => {
          self.matrix.copy(member.brain.matrix);
          self.matrixWorldNeedsUpdate = true;
        }}
      >
        <meshStandardMaterial
          ref={brainMatRef}
          color={BRAIN_BASE}
          roughness={0.28}
          metalness={0.45}
        />
      </mesh>

      <group ref={swirlGroupRef}>
        <instancedMesh
          ref={swirlRef}
          args={[
            member.swirl.geometry,
            undefined,
            Math.max(member.swirl.matrices.length, 1),
          ]}
          frustumCulled={false}
        >
          <meshStandardMaterial
            ref={swirlMatRef}
            color={BRAIN_BASE}
            roughness={0.2}
            metalness={0.3}
            transparent
            opacity={0.85}
          />
        </instancedMesh>
      </group>

      {member.station && (
        <mesh
          geometry={member.station.geometry}
          matrixAutoUpdate={false}
          onUpdate={(self) => {
            // Station matrices are world-space; undo the group transform.
            self.matrix.copy(member.station!.matrix);
            if (self.parent) {
              self.matrix.premultiply(self.parent.matrixWorld.clone().invert());
            }
            self.matrixWorldNeedsUpdate = true;
          }}
        >
          <meshStandardMaterial
            color={STRUCTURE_BASE}
            roughness={0.65}
            metalness={0.5}
          />
        </mesh>
      )}
    </group>
  );
}

/** Placeholder only — the six-layer Core is built from scratch in phase 4. */
function CorePlaceholder() {
  const ref = useRef<Mesh>(null);

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh || boardStore.getState().reducedMotion) return;
    mesh.scale.setScalar(
      1 + Math.sin(state.clock.elapsedTime * 0.4 * Math.PI * 2) * 0.03,
    );
  });

  return (
    <mesh ref={ref} position={[CORE_POSITION[0], CORE_POSITION[1], CORE_POSITION[2]]}>
      <sphereGeometry args={[0.42, 32, 32]} />
      <meshStandardMaterial
        color="#0a1a2a"
        emissive={SEMANTIC.voteFor}
        emissiveIntensity={1.4}
        roughness={0.2}
        metalness={0.4}
      />
    </mesh>
  );
}

export default function BoardroomScene() {
  const model = useBoardroomModel();
  const [bloomTargets, setBloomTargets] = useState<Object3D[]>([]);

  /**
   * Bloom is selective: only the emissive brain shells enter the
   * selection, so the plinth and stations never glow.
   */
  const register = useCallback((id: BrainId, object: Object3D | null) => {
    if (object) object.userData.brainId = id;
    setBloomTargets((prev) =>
      object
        ? prev.includes(object)
          ? prev
          : [...prev, object]
        : prev.filter((o) => o.userData.brainId !== id),
    );
  }, []);

  return (
    <>
      <CameraRig />

      <ambientLight intensity={0.35} />
      <pointLight position={[0, 2.5, 8]} intensity={18} distance={40} />
      <directionalLight position={[-4, 5, 6]} intensity={0.5} />

      {model.members.map((member) => (
        <MemberNode key={member.id} member={member} register={register} />
      ))}

      {model.plinth.map((part) => (
        <PlinthPart key={part.geometry.uuid} part={part} />
      ))}

      <CorePlaceholder />

      <EffectComposer enableNormalPass={false}>
        <SelectiveBloom
          selection={bloomTargets}
          intensity={1.15}
          luminanceThreshold={0.25}
          luminanceSmoothing={0.3}
          mipmapBlur
        />
      </EffectComposer>
    </>
  );
}
