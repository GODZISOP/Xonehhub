"use client";

import React from "react";
import {
  motion,
  useScroll,
  useTransform,
  MotionValue,
} from "framer-motion";

// Streamlined downward-flowing curved path that tracks scroll synchronously in an elegant S-curve zigzag
export const SKIPER19_FLOWING_PATH =
  "M640 100 C920 260, 1100 520, 980 780 C860 1040, 220 1080, 160 1420 C100 1760, 1180 1720, 1100 2050 C1020 2380, 460 2380, 640 2680";

export const SKIPER19_ORIGINAL_PATH = SKIPER19_FLOWING_PATH;
export const SKIPER19_SVG_PATH = SKIPER19_FLOWING_PATH;

export interface LinePathProps {
  className?: string;
  scrollYProgress?: MotionValue<number>;
  pathLength?: MotionValue<number>;
  pathData?: string;
  strokeColor?: string;
  strokeWidth?: number;
  showTrack?: boolean;
  trackColor?: string;
  trackStrokeWidth?: number;
  pathLengthRange?: [number, number];
  glow?: boolean;
  preserveAspectRatio?: string;
}

export const LinePath: React.FC<LinePathProps> = ({
  className = "absolute inset-0 w-full h-full",
  scrollYProgress,
  pathLength: externalPathLength,
  pathData = SKIPER19_FLOWING_PATH,
  strokeColor = "#9333EA",
  strokeWidth = 16,
  showTrack = true,
  trackColor = "rgba(147, 51, 234, 0.12)",
  trackStrokeWidth = 14,
  pathLengthRange = [0, 1],
  glow = true,
  preserveAspectRatio = "none",
}) => {
  const defaultScroll = useScroll();
  const effectiveProgress = scrollYProgress ?? defaultScroll.scrollYProgress;

  const defaultPathLength = useTransform(
    effectiveProgress,
    [0, 1],
    pathLengthRange
  );

  const finalPathLength = externalPathLength ?? defaultPathLength;

  return (
    <svg
      viewBox="0 0 1278 2680"
      fill="none"
      overflow="visible"
      preserveAspectRatio={preserveAspectRatio}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        {glow && (
          <filter id="skiper19-glow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation="6"
              floodColor={strokeColor}
              floodOpacity="0.45"
            />
          </filter>
        )}
      </defs>

      {/* Faint background track guide */}
      {showTrack && (
        <path
          d={pathData}
          stroke={trackColor}
          strokeWidth={trackStrokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="6 14"
        />
      )}

      {/* Main Dynamic Stroke Animation (Hardware accelerated pathLength) */}
      <motion.path
        d={pathData}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={glow ? "url(#skiper19-glow)" : undefined}
        style={{
          pathLength: finalPathLength,
        }}
      />
    </svg>
  );
};
