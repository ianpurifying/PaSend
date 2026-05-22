"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import Icon from "@/components/ui/Icon";

const testimonials = [
  {
    quote: "PaSend has completely changed how I use AI. I no longer pay $100+ a month for tools I barely use. I just pay cents when I need them.",
    author: "Mark S.",
    role: "Freelance Writer, Cebu",
  },
  {
    quote: "The autonomous agent is like magic. I describe my task, and it handles all the API calls and micropayments in the background.",
    author: "Elena R.",
    role: "SEO Specialist, Manila",
  },
  {
    quote: "Finally, a payment solution that makes sense for the gig economy. Morph L2 makes these micropayments actually feasible without gas fees eating the cost.",
    author: "David L.",
    role: "Fullstack Dev",
  },
];

export default function Testimonials() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      cardsRef.current.forEach((card, index) => {
        if (!card) return;

        gsap.fromTo(
          card,
          { opacity: 0, x: 50 },
          {
            opacity: 1,
            x: 0,
            duration: 0.8,
            delay: index * 0.15,
            ease: "power3.out",
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 70%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="py-32 bg-[#0A0A0A] border-t border-white/10 relative overflow-hidden">
      <div className="max-w-[1120px] mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-[32px] sm:text-[48px] font-bold tracking-tight text-white mb-6">
            Loved by builders.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              ref={(el) => {
                cardsRef.current[index] = el;
              }}
              className="p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors duration-300 flex flex-col justify-between"
            >
              <div className="mb-8">
                <div className="flex gap-1 mb-6 text-[#34C759]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg key={star} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="opacity-80">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  ))}
                </div>
                <p className="text-[17px] text-white/80 leading-relaxed italic">
                  &quot;{testimonial.quote}&quot;
                </p>
              </div>
              <div>
                <p className="text-[15px] font-bold text-white">{testimonial.author}</p>
                <p className="text-[14px] text-white/50">{testimonial.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
