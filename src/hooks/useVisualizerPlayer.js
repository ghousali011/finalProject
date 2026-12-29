"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { narrate } from "@/utils/narration";
import { playStepTone } from "@/utils/soundSynth";

const emptySteps = [];

export function useVisualizerPlayer(steps = emptySteps, options = {}) {
  const { initialSpeed = 1, autoPlay = false } = options;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(initialSpeed);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceError, setVoiceError] = useState(false);
  const [sequence, setSequence] = useState(steps);
  const previous = useRef({ step: steps[0], enabled: true });
  const totalSteps = steps.length;
  const currentStep = steps[sequence === steps ? currentIndex : 0];

  if (sequence !== steps) {
    setSequence(steps);
    setCurrentIndex(0);
    setIsPlaying(autoPlay && steps.length > 1);
  }

  useEffect(() => {
    try {
      setVoiceEnabled(localStorage.getItem("dsa-voice") !== "off");
    } catch {}
  }, []);

  function toggleVoice() {
    setVoiceError(false);
    setVoiceEnabled(!voiceEnabled);
    try {
      localStorage.setItem("dsa-voice", voiceEnabled ? "off" : "on");
    } catch {}
  }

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

  useEffect(() => {
    const changed = previous.current.step !== currentStep || !previous.current.enabled;
    previous.current = { step: currentStep, enabled: voiceEnabled };
    if (!currentStep || (!isPlaying && !changed)) return;

    let timer;
    const advance = () => {
      if (!isPlaying) return;
      if (currentIndex + 1 >= totalSteps) setIsPlaying(false);
      else setCurrentIndex(currentIndex + 1);
    };

    if (voiceEnabled && currentStep.message) {
      return narrate(currentStep.message, speed, advance, () => {
        setVoiceError(true);
        setVoiceEnabled(false);
      });
    }

    if (isPlaying) {
      timer = setTimeout(advance, 550 / speed);
      return () => clearTimeout(timer);
    }
  }, [currentStep, currentIndex, totalSteps, isPlaying, speed, voiceEnabled]);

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
    voiceEnabled,
    voiceError,
    toggleVoice,
    play,
    pause,
    togglePlay,
    stepForward,
    stepBackward,
    reset,
    jumpTo,
  };
}
