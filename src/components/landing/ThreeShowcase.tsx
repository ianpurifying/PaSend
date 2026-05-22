"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Canvas } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";

import { useGLTF } from "@react-three/drei";

function ActualModel() {
  const meshRef = useRef<any>(null);
  // This will load your actual .glb model
  const { scene } = useGLTF("/assets/models/ai-assistant.glb");

  useEffect(() => {
    if (!meshRef.current) return;
    
    // We animate the rotation of this model based on scroll
    gsap.to(meshRef.current.rotation, {
      y: Math.PI * 2,
      x: Math.PI / 4,
      ease: "none",
      scrollTrigger: {
        trigger: "#three-showcase",
        start: "top top",
        end: "bottom top",
        scrub: 1, // Smooth scrubbing
      },
    });
  }, []);

  return (
    <primitive ref={meshRef} object={scene} scale={[2, 2, 2]} />
  );
}

export default function ThreeShowcase() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Pin the section
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "+=2000",
        pin: true,
        scrub: 1,
      });

      // Animate the text fading in and out
      gsap.fromTo(
        textRef.current,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "+=1000",
            scrub: 1,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="three-showcase"
      ref={sectionRef}
      className="relative h-screen w-full bg-[#0A0A0A] overflow-hidden flex items-center justify-center"
    >
      <div className="absolute inset-0 z-0">
        {/* TODO: Place file here: /public/assets/models/ai-assistant.glb */}
        <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          <ActualModel />
          <Environment preset="city" />
          {/* <OrbitControls enableZoom={false} enablePan={false} /> */}
        </Canvas>
      </div>

      <div
        ref={textRef}
        className="relative z-10 max-w-4xl mx-auto px-6 text-center pointer-events-none"
      >
        <h2 className="text-[40px] sm:text-[64px] font-bold tracking-tight text-white leading-tight mb-6">
          Intelligence that pays <br /> for itself.
        </h2>
        <p className="text-[20px] text-white/60 font-medium max-w-2xl mx-auto">
          No more juggling subscriptions. Your AI agent autonomously navigates the decentralized web, purchasing compute, API calls, and premium models strictly on a per-task basis using Morph L2.
        </p>
      </div>
    </section>
  );
}
