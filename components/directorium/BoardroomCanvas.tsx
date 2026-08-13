"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { ACESFilmicToneMapping } from "three";
import { boardActions } from "@/lib/directorium/board-store";
import { CORE_POSITION } from "@/lib/directorium/scene-layout";
import BoardroomScene from "./scene/BoardroomScene";

/**
 * Canvas host for the boardroom.
 *
 * The camera is a ~35mm-equivalent perspective (fov 50) with a slight 3/4
 * elevation. The source scene was authored orthographically; perspective
 * is a deliberate art-direction change, which is also why the dial is
 * regularized in lib/directorium/scene-layout.
 */
export default function BoardroomCanvas() {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => boardActions.setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{
        fov: 50,
        near: 0.1,
        far: 100,
        position: [0, 1.35, CORE_POSITION[2] + 7.1],
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <Suspense fallback={null}>
        <BoardroomScene />
      </Suspense>
    </Canvas>
  );
}
