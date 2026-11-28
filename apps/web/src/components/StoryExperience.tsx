import {Canvas} from "@react-three/fiber";
import {Environment,ContactShadows,Float} from "@react-three/drei";
import {useEffect,useRef,useState} from "react";
import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {ArrowDownRight} from "lucide-react";
import Mannequin from "./Mannequin";
gsap.registerPlugin(ScrollTrigger);
const chapters=[
{index:"01 / THE SILHOUETTE",title:["Less,","but considered."],body:"A better everyday starts with a better point of view. Clean lines, considered weight, and room to move.",note:"THE EVERYDAY HOODIE · 420 GSM"},
{index:"02 / THE MATERIAL",title:["Made to","move with you."],body:"Soft structure. A brushed interior. A relaxed shape that keeps its form long after the first wear.",note:"HEAVYWEIGHT COTTON · RELAXED FIT"},
{index:"03 / THE DETAILS",title:["Nothing","without purpose."],body:"Every seam, proportion and finish has a reason to be here. No noise. Just the details that matter.",note:"BUILT FOR REPEAT WEAR"}];
export default function StoryExperience(){
 const progress=useRef(0);const [chapter,setChapter]=useState(0);
 useEffect(()=>{const lenis=new Lenis({lerp:.085,smoothWheel:true});lenis.on("scroll",ScrollTrigger.update);const tick=(t:number)=>lenis.raf(t*1000);gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0);
 const trigger=ScrollTrigger.create({trigger:".story-experience",start:"top top",end:"bottom bottom",scrub:1.1,onUpdate:self=>{progress.current=self.progress;const n=Math.min(2,Math.floor(self.progress*3));setChapter(v=>v===n?v:n);}});
 return()=>{trigger.kill();gsap.ticker.remove(tick);lenis.destroy();};},[]);
 const active=chapters[chapter];
 return <section className="story-experience" id="story" aria-label="FOLD/FORM collection story"><div className="story-sticky">
 <div className="story-kicker">{active.index}</div><div className="story-copy"><p className="eyebrow">A STUDY IN EVERYDAY FORM</p><h2>{active.title.map(line=><span key={line}>{line}</span>)}</h2><p className="story-description">{active.body}</p><p className="story-note">{active.note}</p><a className="text-link" href="#shop">DISCOVER THE COLLECTION <ArrowDownRight size={16}/></a></div>
 <div className="mannequin-canvas" aria-label="Scroll to rotate the 3D outfit mannequin"><Canvas camera={{position:[0,.65,5.3],fov:34}} dpr={[1,1.7]} gl={{antialias:true,alpha:true,powerPreference:"high-performance"}} shadows><ambientLight intensity={1.15}/><directionalLight position={[4,7,5]} intensity={2.2} castShadow/><directionalLight position={[-4,3,-3]} intensity={1.05} color="#e8dfcf"/><Environment preset="studio"/><Float speed={.8} rotationIntensity={.035} floatIntensity={.12}><Mannequin progress={progress}/></Float><ContactShadows position={[0,-.58,0]} opacity={.28} scale={4.2} blur={2.8} far={2.5}/></Canvas></div>
 <div className="story-scroll-hint"><span>SCROLL TO EXPLORE</span><span className="scroll-line"/></div><div className="story-counter">0{chapter+1} <span>/</span> 03</div>
 </div></section>;
}
