
import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
interface AvatarModelProps {
  modelPath: string;
}

function AvatarModel({ modelPath }: AvatarModelProps) {
  const { scene } = useGLTF(modelPath);

  useEffect(() => {
    const box = new THREE.Box3().setFromObject(scene);
const size = new THREE.Vector3();
const center = new THREE.Vector3();

box.getSize(size);
box.getCenter(center);

console.log("AVATAR DIMENSIONS:", {
  width: size.x,
  height: size.y,
  depth: size.z,
  center,
});
    console.log("AVATAR MODEL:", modelPath);

    scene.traverse((object) => {
      const mesh = object as import("three").Mesh;
    
      if (mesh.isMesh) {
       console.log({
  name: mesh.name,
  type: mesh.isSkinnedMesh ? "Skinned Mesh" : "Mesh",
  materialNames: Array.isArray(mesh.material)
    ? mesh.material.map((mat) => mat.name)
    : mesh.material.name,
  vertexCount: mesh.geometry.attributes.position?.count,
});
      }
    });
  }, [scene, modelPath]);

  return <primitive object={scene} />;
}

interface AvatarViewerProps {
  gender: "male" | "female";
}

export default function AvatarViewer({ gender }: AvatarViewerProps) {
  const modelPath =
    gender === "male"
      ? "/models/avatars/male/base-male.glb"
      : "/models/avatars/female/base-female.glb";

  return (
    <div style={{ width: "100%", height: "500px" }}>
      <Canvas
        camera={{ position: [0, 1.5, 4], fov: 40 }}
        shadows
      >
        <color attach="background" args={["#151820"]} />

        <ambientLight intensity={1.5} />

        <directionalLight
          position={[5, 8, 5]}
          intensity={2}
          castShadow
        />

       <Suspense fallback={null}>
  <AvatarModel modelPath={modelPath} />
</Suspense>

        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={2}
          maxDistance={8}
          target={[0, 1, 0]}
        />
      </Canvas>
    </div>
  );
}
