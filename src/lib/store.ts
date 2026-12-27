import { useEffect, useRef, useState } from "react";
import { readStored, writeStored } from "../services/storage";
import { SOMATIC_DURATION } from "./somatic";
import type { EyeExerciseResult } from "./eyes";

export type Feature =
  | "eyes"
  | "release"
  | "movement"
  | "fasting"
  | "supplements"
  | "weight"
  | "audio";
export type SessionKind =
  "eyes" | "release" | "movement" | "breathing" | "sigh" | "vent";
export type Entry = {
  date: string;
  mood?: number;
  weight?: number;
  weightNote?: string;
};
export type Completed = {
  at: number;
  kind: SessionKind | "master";
  seconds: number;
  exerciseId?: string;
  routineId?: string;
  routineName?: string;
  exercises?: EyeExerciseResult[];
};
export type Settings = {
  features: Record<Feature, boolean>;
  intervals: Record<"eyes" | "release" | "movement", number>;
  quiet: boolean;
  name: string;
};
export const defaultSettings: Settings = {
  features: {
    eyes: true,
    release: true,
    movement: true,
    fasting: true,
    supplements: true,
    weight: false,
    audio: true,
  },
  intervals: { eyes: 20, release: 40, movement: 60 },
  quiet: false,
  name: "",
};
export function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => readStored(key,fallback));
  const fallbackRef = useRef(fallback);
  useEffect(() => {
    fallbackRef.current = fallback;
  }, [fallback]);
  useEffect(() => {
    writeStored(key,value);
  }, [key, value]);
  useEffect(()=>{
    const update=(event:Event)=>{
      if(event instanceof CustomEvent && event.detail!==key)return;
      const next=readStored(key,fallbackRef.current);
      setValue(previous=>JSON.stringify(previous)===JSON.stringify(next)?previous:next);
    };
    window.addEventListener("tdrop:storage-change",update);
    window.addEventListener("storage",update);
    return()=>{window.removeEventListener("tdrop:storage-change",update);window.removeEventListener("storage",update);};
  },[key]);
  return [value, setValue] as const;
}
export const localDate = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const clock = (seconds: number) =>
  `${String(Math.floor(Math.max(0, seconds) / 60)).padStart(2, "0")}:${String(Math.max(0, Math.floor(seconds)) % 60).padStart(2, "0")}`;
export const routines = [
  {
    id: "eyes" as const,
    name: "Rest your eyes",
    description: "Look away. Find a fresh perspective.",
    duration: 30,
    interval: 20,
    label: "Eye care",
  },
  {
    id: "release" as const,
    name: "Release the tension",
    description: "Soften your jaw, shoulders, and body.",
    duration: SOMATIC_DURATION,
    interval: 40,
    label: "Somatic reset",
  },
  {
    id: "movement" as const,
    name: "Make a little movement",
    description: "Stand up, stretch out, come back lighter.",
    duration: 180,
    interval: 60,
    label: "Movement",
  },
];
