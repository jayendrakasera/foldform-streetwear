import {useRef,type MutableRefObject} from "react";
import {useFrame} from "@react-three/fiber";
import * as THREE from "three";
export default function Mannequin({progress}:{progress:MutableRefObject<number>}){
 const root=useRef<THREE.Group>(null);
 useFrame((state,delta)=>{if(!root.current)return;const r=progress.current*Math.PI*2+Math.sin(state.clock.elapsedTime*.35)*.025;root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,r,5,delta);root.current.position.y=THREE.MathUtils.damp(root.current.position.y,.05+Math.sin(state.clock.elapsedTime*.8)*.035,4,delta);});
 const fabric="#d8d1c6",trouser="#aaa398",skin="#c9c0b4";
 return <group ref={root} position={[0,.05,0]} scale={1.08}>
 <mesh position={[0,1.84,0]} castShadow><sphereGeometry args={[.22,32,32]}/><meshStandardMaterial color={skin} roughness={.85}/></mesh>
 <mesh position={[0,1.54,0]}><cylinderGeometry args={[.08,.09,.22,24]}/><meshStandardMaterial color={skin}/></mesh>
 <mesh position={[0,1.08,0]} castShadow receiveShadow><capsuleGeometry args={[.39,.78,8,24]}/><meshStandardMaterial color={fabric} roughness={.96}/></mesh>
 <mesh position={[0,.58,0]}><boxGeometry args={[.77,.13,.47]}/><meshStandardMaterial color="#c8c0b5" roughness={1}/></mesh>
 <mesh position={[0,1.49,-.12]} rotation={[.1,0,0]}><torusGeometry args={[.23,.1,14,32,Math.PI]}/><meshStandardMaterial color="#c8c0b5" roughness={1}/></mesh>
 <mesh position={[-.54,1.13,0]} rotation={[0,0,-.28]} castShadow><capsuleGeometry args={[.15,.82,8,16]}/><meshStandardMaterial color={fabric} roughness={1}/></mesh>
 <mesh position={[.54,1.13,0]} rotation={[0,0,.28]} castShadow><capsuleGeometry args={[.15,.82,8,16]}/><meshStandardMaterial color={fabric} roughness={1}/></mesh>
 <mesh position={[-.2,.05,0]} castShadow><capsuleGeometry args={[.17,.98,8,16]}/><meshStandardMaterial color={trouser} roughness={1}/></mesh>
 <mesh position={[.2,.05,0]} castShadow><capsuleGeometry args={[.17,.98,8,16]}/><meshStandardMaterial color={trouser} roughness={1}/></mesh>
 <mesh position={[-.2,-.48,.07]} castShadow><boxGeometry args={[.3,.12,.5]}/><meshStandardMaterial color="#9e978c"/></mesh>
 <mesh position={[.2,-.48,.07]} castShadow><boxGeometry args={[.3,.12,.5]}/><meshStandardMaterial color="#9e978c"/></mesh>
 </group>;
}
