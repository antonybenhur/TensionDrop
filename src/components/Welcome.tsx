import { useState } from "react";
import { useStored } from "../lib/store";
import { ArrowRight, X } from "lucide-react";

export default function Welcome({ onQuick }: { onQuick: () => void }) {
  const [saved, setSaved] = useStored<{
    dismissed: boolean;
    interest: "all" | "eyes" | "body" | "mind";
  }>("onboarding", { dismissed: false, interest: "all" });
  const [interest, setInterest] = useState(saved.interest);

  if (saved.dismissed) return null;

  return (
    <section className="welcome-strip" aria-label="Getting started">
      <div className="welcome-copy">
        <h2>Start with a quick break</h2>
        <p>Local-first wellness breaks. No account needed.</p>
      </div>
      <div className="welcome-actions">
        <select
          aria-label="Focus area"
          value={interest}
          onChange={(e) => setInterest(e.target.value as typeof interest)}
        >
          <option value="all">Everything</option>
          <option value="eyes">Eyes</option>
          <option value="body">Body</option>
          <option value="mind">Mind</option>
        </select>
        <button
          className="button primary"
          onClick={() => {
            setSaved({ dismissed: true, interest });
            onQuick();
          }}
        >
          Try Quick Reset <ArrowRight size={14} />
        </button>
        <button
          className="icon-button"
          aria-label="Dismiss welcome"
          onClick={() => setSaved({ dismissed: true, interest })}
        >
          <X size={16} />
        </button>
      </div>
    </section>
  );
}
