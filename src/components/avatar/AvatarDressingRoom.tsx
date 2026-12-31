
import { Suspense, useMemo, useRef, useState } from "react";
import { Vector3 } from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { OrbitControls, RoundedBox, Text, useGLTF } from "@react-three/drei";
import { SkeletonUtils } from "three-stdlib";
interface AvatarDressingRoomProps {
  gender: "male" | "female";
}
function AvatarRoomCharacter({
  gender,
}: {
  gender: "male" | "female";
}) {
  const modelPath =
    gender === "male"
      ? "/models/avatars/male/base-male.glb"
      : "/models/avatars/female/base-female.glb";

  const { scene } = useGLTF(modelPath);

  // Create an independent copy of the avatar.
  const clonedScene = useMemo(() => {
    const cloned = SkeletonUtils.clone(scene);

    // Hide the existing navy clothing on the male avatar.
    if (gender === "male") {
      const existingClothing = cloned.getObjectByName(
        "VD_Man_Average_6"
      );

      if (existingClothing) {
        existingClothing.visible = false;
      }
    }

    return cloned;
  }, [scene, gender]);

  return (
    <primitive
      object={clonedScene}
      position={[0, 0.06, 0]}
      scale={1}
    />
  );
}

function Wardrobe({
  onOpenClothing,
}: {
  onOpenClothing: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const leftDoor = useRef<Group>(null);
  const rightDoor = useRef<Group>(null);

  useFrame(() => {
    const targetAngle = isOpen ? Math.PI / 2.5 : 0;

    if (leftDoor.current) {
      leftDoor.current.rotation.y +=
        (-targetAngle - leftDoor.current.rotation.y) * 0.12;
    }

    if (rightDoor.current) {
      rightDoor.current.rotation.y +=
        (targetAngle - rightDoor.current.rotation.y) * 0.12;
    }
  });

  return (
    <group position={[-2.2, 1.4, -1.5]}>
      {/* Wardrobe body */}
      <RoundedBox
        args={[1.5, 2.8, 0.8]}
        radius={0.06}
        onClick={(event) => {
          event.stopPropagation();
          setIsOpen((previous) => {
  const nextState = !previous;

  if (nextState) {
    onOpenClothing();
  }

  return nextState;
});
        }}
      >
        <meshStandardMaterial color="#493326" />
      </RoundedBox>

      {/* Left wardrobe door */}
      <group ref={leftDoor} position={[-0.75, 0, 0.43]}>
        <mesh
          position={[0.375, 0, 0]}
          onClick={(event) => {
            event.stopPropagation();
            setIsOpen((previous) => {
  const nextState = !previous;

  if (nextState) {
    onOpenClothing();
  }

  return nextState;
});
          }}
        >
          <boxGeometry args={[0.74, 2.65, 0.07]} />
          <meshStandardMaterial
            color="#694832"
            metalness={0.1}
            roughness={0.65}
          />
        </mesh>

        {/* Left door handle */}
        <mesh position={[0.64, 0, 0.06]}>
          <sphereGeometry args={[0.045]} />
          <meshStandardMaterial color="#e5c58c" metalness={0.7} />
        </mesh>
      </group>

      {/* Right wardrobe door */}
      <group ref={rightDoor} position={[0.75, 0, 0.43]}>
        <mesh
          position={[-0.375, 0, 0]}
          onClick={(event) => {
            event.stopPropagation();
            setIsOpen((previous) => {
  const nextState = !previous;

  if (nextState) {
    onOpenClothing();
  }

  return nextState;
});
          }}
        >
          <boxGeometry args={[0.74, 2.65, 0.07]} />
          <meshStandardMaterial
            color="#694832"
            metalness={0.1}
            roughness={0.65}
          />
        </mesh>

        {/* Right door handle */}
        <mesh position={[-0.64, 0, 0.06]}>
          <sphereGeometry args={[0.045]} />
          <meshStandardMaterial color="#e5c58c" metalness={0.7} />
        </mesh>
      </group>

      {/* Wardrobe title */}
      <Text
        position={[0, 1.55, 0.02]}
        fontSize={0.16}
        color="#ffffff"
        anchorX="center"
      >
        WARDROBE
      </Text>

      {/* Interaction hint */}
      <Text
        position={[0, -1.55, 0.02]}
        fontSize={0.11}
        color="#8deaff"
        anchorX="center"
      >
        {isOpen ? "CLICK TO CLOSE" : "CLICK TO OPEN"}
      </Text>
    </group>
  );
}


function Mirror() {
  return (
    <group position={[2.1, 1.5, -1.5]}>
      <RoundedBox args={[1.1, 2.3, 0.12]} radius={0.12}>
        <meshStandardMaterial color="#c49b62" metalness={0.7} />
      </RoundedBox>

      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[0.9, 2.05]} />
        <meshStandardMaterial
          color="#9ed9e8"
          metalness={0.85}
          roughness={0.12}
        />
      </mesh>

      <Text
        position={[0, 1.3, 0.1]}
        fontSize={0.15}
        color="#ffffff"
        anchorX="center"
      >
        MIRROR
      </Text>
    </group>
  );
}

function ShoeRack() {
  return (
    <group position={[-2.2, 0.45, 0.5]}>
      <RoundedBox args={[1.5, 0.9, 0.65]} radius={0.04}>
        <meshStandardMaterial color="#654735" />
      </RoundedBox>

      <mesh position={[0, 0, 0.34]}>
        <boxGeometry args={[1.35, 0.04, 0.04]} />
        <meshStandardMaterial color="#d6b477" />
      </mesh>

      <Text
        position={[0, 0.58, 0]}
        fontSize={0.13}
        color="#ffffff"
        anchorX="center"
      >
        SHOE RACK
      </Text>
    </group>
  );
}

function DressingTable() {
  return (
    <group position={[2.1, 0.55, 0.5]}>
      <RoundedBox args={[1.5, 0.9, 0.7]} radius={0.04}>
        <meshStandardMaterial color="#493326" />
      </RoundedBox>

      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.65, 0.08, 0.8]} />
        <meshStandardMaterial color="#c49b62" />
      </mesh>

      <Text
        position={[0, 1.1, 0]}
        fontSize={0.13}
        color="#ffffff"
        anchorX="center"
      >
        ACCESSORIES
      </Text>
    </group>
  );
}

export default function AvatarDressingRoom({
  gender,
}: AvatarDressingRoomProps) {
    const [isClothingPanelOpen, setIsClothingPanelOpen] = useState(false);
  return (
    <div className="w-full h-[650px] overflow-hidden rounded-2xl bg-[#10141d]">
      <Canvas camera={{ position: [0, 3.2, 7], fov: 48 }} shadows>
        <color attach="background" args={["#10141d"]} />

        <ambientLight intensity={1.2} />

        <directionalLight
          position={[4, 8, 5]}
          intensity={2}
          castShadow
        />

        <pointLight position={[0, 3, 2]} intensity={1.2} color="#8deaff" />

        {/* Floor */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.05, 0]}
          receiveShadow
        >
          <planeGeometry args={[8, 8]} />
          <meshStandardMaterial color="#292d38" />
        </mesh>

        {/* Back wall */}
        <mesh position={[0, 2, -2]}>
          <boxGeometry args={[8, 4, 0.15]} />
          <meshStandardMaterial color="#202633" />
        </mesh>

        {/* Side walls */}
        <mesh position={[-4, 2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[4, 4, 0.15]} />
          <meshStandardMaterial color="#171e29" />
        </mesh>

        <mesh position={[4, 2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[4, 4, 0.15]} />
          <meshStandardMaterial color="#171e29" />
        </mesh>

       <Wardrobe
  onOpenClothing={() => setIsClothingPanelOpen(true)}
/>
        <Mirror />
        <ShoeRack />
        <DressingTable />

       {/* Character display platform */}
<group position={[0, 0, 0]}>
  <mesh position={[0, 0.02, 0]} receiveShadow>
    <cylinderGeometry args={[0.85, 0.85, 0.08, 48]} />
    <meshStandardMaterial
      color="#00c9e8"
      metalness={0.5}
      roughness={0.3}
    />
  </mesh>
</group>

{/* Actual 3D student character */}
<Suspense fallback={null}>
  <AvatarRoomCharacter gender={gender} />
</Suspense>
        <OrbitControls
          enablePan={false}
          enableZoom
          minDistance={5}
          maxDistance={11}
          maxPolarAngle={Math.PI / 2.05}
          target={[0, 1.2, 0]}
        />
      </Canvas>
    </div>
  );
}
