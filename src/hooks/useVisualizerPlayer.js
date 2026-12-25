"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { playStepTone } from "@/utils/soundSynth";

/**
 * Shared playback controller hook used by every DSA module.
 * Steps through an array of snapshot objects produced by any algorithm.
 */
export function useVisualizerPlayer(steps = [], options = {}) {
  const { initialSpeed = 1, autoPlay = false } = options;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(initialSpeed);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const timerRef = useRef(null);
  const totalSteps = steps.length;
  const currentStep = totalSteps > 0 ? steps[Math.min(currentIndex, totalSteps - 1)] : null;

  // Reset index when a new step sequence is loaded
  useEffect(() => {
    setCurrentIndex(0);
    setIsPlaying(autoPlay && steps.length > 1);
  }, [steps, autoPlay]);

  // Optional audio feedback whenever step advances
  useEffect(() => {
    if (!soundEnabled || !currentStep) return;
    const toneValue =
      currentStep.toneValue ??
      (Array.isArray(currentStep.array) && currentStep.comparing?.length
        ? currentStep.array[currentStep.comparing[0]]
        : 45);
    const toneType = currentStep.swapping?.length ? "swap" : "compare";
    playStepTone(toneValue, toneType);
  }, [currentIndex, soundEnabled, currentStep]);

  // Auto-advance timer when playing
  useEffect(() => {
    if (!isPlaying || totalSteps === 0) return;

    if (currentIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }

    const delayMs = Math.max(35, Math.round(550 / speed));
    timerRef.current = setTimeout(() => {
      setCurrentIndex((prev) => Math.min(prev + 1, totalSteps - 1));
    }, delayMs);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, currentIndex, totalSteps, speed]);

  const play = useCallback(() => {
    if (totalSteps === 0) return;
    if (currentIndex >= totalSteps - 1) {
      setCurrentIndex(0);
    }
    setIsPlaying(true);
  }, [currentIndex, totalSteps]);

  const pause = useCallback(() => setIsPlaying(false), []);

  const togglePlay = useCallback(() => {
    if (isPlaying) pause();
    else play();
  }, [isPlaying, pause, play]);

  const stepForward = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((prev) => Math.min(prev + 1, Math.max(0, totalSteps - 1)));
  }, [totalSteps]);

  const stepBackward = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex(0);
  }, []);

  const jumpTo = useCallback(
    (index) => {
      setIsPlaying(false);
      setCurrentIndex(Math.max(0, Math.min(index, Math.max(0, totalSteps - 1))));
    },
    [totalSteps]
  );

  return {
    currentIndex,
    totalSteps,
    currentStep,
    isPlaying,
    speed,
    setSpeed,
    soundEnabled,
    setSoundEnabled,
    play,
    pause,
    togglePlay,
    stepForward,
    stepBackward,
    reset,
    jumpTo,
  };
}
