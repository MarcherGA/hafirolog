"use client";
import { useEffect, useRef, useState } from 'react';

// A light in-app adaptation of nexu-io/motion-anything recipes:
// - count-up: metrics animate when visible
// - click-spark: one restrained click feedback burst
// - decrypted-text: headline decodes on load
// Motion follows their spec: transform/opacity only, short ease-out, respects reduced motion via CSS.
export function CountUp({ value, suffix='' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null); const [n,setN]=useState(value);
  useEffect(()=>{ const el=ref.current; if(!el) return; let raf=0; const obs=new IntersectionObserver(([e])=>{ if(!e.isIntersecting) return; setN(0); const t0=performance.now(); const loop=(t:number)=>{ const p=Math.min(1,(t-t0)/700); setN(Math.round(value*(1-Math.pow(1-p,3)))); if(p<1) raf=requestAnimationFrame(loop);}; raf=requestAnimationFrame(loop); obs.disconnect();}); obs.observe(el); return()=>{cancelAnimationFrame(raf); obs.disconnect();};},[value]);
  return <span ref={ref}>{n.toLocaleString('he-IL')}{suffix}</span>;
}
export function ClickSparkLayer(){
  useEffect(()=>{ const handler=(e:MouseEvent)=>{ const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches; if(reduced) return; for(let i=0;i<8;i++){ const s=document.createElement('i'); s.className='spark'; const a=(Math.PI*2*i)/8; s.style.left=e.clientX+'px'; s.style.top=e.clientY+'px'; s.style.setProperty('--x',Math.cos(a)*42+'px'); s.style.setProperty('--y',Math.sin(a)*42+'px'); document.body.appendChild(s); setTimeout(()=>s.remove(),450);} }; window.addEventListener('click',handler); return()=>window.removeEventListener('click',handler); },[]); return null;
}
export function DecryptedText({ text }: { text: string }) { const chars='אבגדהוזחטיכלמנסעפצקרשת!?#₪'; const [out,setOut]=useState(text.replace(/\S/g,'█')); useEffect(()=>{ let step=0; const timer=setInterval(()=>{ step++; setOut(text.split('').map((ch,i)=> ch===' ' ? ' ' : (i<step ? ch : chars[(i+step)%chars.length])).join('')); if(step>text.length) clearInterval(timer);},34); return()=>clearInterval(timer);},[text]); return <span className="decrypt" aria-label={text}>{out}</span>; }
