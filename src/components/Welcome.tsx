import { useState } from "react";
import { useStored } from "../lib/store";
import { ArrowRight,X } from "lucide-react";
export default function Welcome({onQuick}:{onQuick:()=>void}){
 const [saved,setSaved]=useStored<{dismissed:boolean;interest:"all"|"eyes"|"body"|"mind"}>("onboarding",{dismissed:false,interest:"all"});
 const [interest,setInterest]=useState(saved.interest);
 if(saved.dismissed)return null;
 return <section className="welcome-strip" aria-label="Optional welcome"><div><span className="eyebrow">WELCOME TO TENSIONDROP</span><h2>A useful pause, in under a minute.</h2><p>Local-first, with no account or AI service. Choose a general wellness break; every step is optional. Optional third-party music may include provider ads.</p></div><label>What interests you?<select value={interest} onChange={e=>setInterest(e.target.value as typeof interest)}><option value="all">A little of everything</option><option value="eyes">Eyes</option><option value="body">Body</option><option value="mind">Mind</option></select></label><button className="button primary" onClick={()=>{setSaved({dismissed:true,interest});onQuick();}}>Choose my first reset <ArrowRight size={15}/></button><button className="icon-button" aria-label="Skip welcome" onClick={()=>setSaved({dismissed:true,interest})}><X size={17}/></button></section>;
}
