import { useState } from "react";
import { ArrowRight,Eye,Hand,Wind,Footprints,Leaf,Sun } from "lucide-react";
import { quickCategories,quickRoutine,defaultAccessibility } from "../lib/wellness";
import { getOption,type MasterRoutine } from "../lib/practices";
import { useStored } from "../lib/store";
import { unlockCues } from "../services/audioCues";
export default function QuickReset({onStart}:{onStart:(r:MasterRoutine)=>void}){
 const [category,setCategory]=useState<string>("eyes"),[duration,setDuration]=useState<120|240|420>(120);
 const [preferences,setPreferences]=useStored("accessibility",defaultAccessibility);
 const routine=quickRoutine(category,duration,preferences.seatedOnly);
 const icons=[Eye,Leaf,Hand,Footprints,Wind,Sun];
 return <div className="quick-page"><header className="page-intro"><span className="eyebrow">A LITTLE ATTENTION, RIGHT HERE</span><h1>How do you feel?</h1><p>Choose what needs a little room. No assessment, just a place to begin.</p></header>
 <div className="quick-layout"><section aria-label="Choose a Quick Reset" className="quick-choices">{quickCategories.map((c,i)=>{const Icon=icons[i];return <button className={"quick-choice "+(category===c.id?"selected":"")} aria-pressed={category===c.id} key={c.id} onClick={()=>setCategory(c.id)}><Icon size={24} strokeWidth={1.3}/><span><strong>{c.name}</strong><small>{c.description}</small></span><ArrowRight size={16}/></button>;})}</section>
 <section className="quick-preview"><span className="eyebrow">YOUR NEXT LITTLE RESET</span><h2>{quickCategories.find(c=>c.id===category)?.name}</h2><fieldset><legend>How much room do you have?</legend><div className="segmented">{([120,240,420] as const).map((seconds,i)=><button aria-pressed={duration===seconds} className={duration===seconds?"active":""} key={seconds} onClick={()=>setDuration(seconds)}>{["Short · 2 min","Medium · 4 min","Longer · 7 min"][i]}</button>)}</div></fieldset><ol>{routine.steps.map(s=><li key={s.key}>{getOption(s.exerciseId)?.name}<small>{s.seconds} seconds</small></li>)}</ol>
 <label className="comfort-check"><input type="checkbox" checked={preferences.seatedOnly} onChange={e=>setPreferences({...preferences,seatedOnly:e.target.checked})}/>Use seated or supported alternatives</label><p>Move comfortably, skip anything you do not want, and breathe in your own way. Preparation and pauses are yours to take.</p><button className="button primary" onClick={()=>{unlockCues();onStart(routine);}}>Begin this reset <ArrowRight size={16}/></button></section></div></div>;
}
