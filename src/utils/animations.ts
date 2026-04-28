import { WithSpringConfig, WithTimingConfig } from 'react-native-reanimated';

export const SPRING: WithSpringConfig = {
  damping: 14,
  stiffness: 180,
  mass: 0.6,
  overshootClamping: false,
  restDisplacementThreshold: 0.01,
  restSpeedThreshold: 0.01,
};

export const SPRING_SOFT: WithSpringConfig = {
  damping: 20,
  stiffness: 120,
  mass: 0.8,
};

export const SPRING_SNAPPY: WithSpringConfig = {
  damping: 10,
  stiffness: 260,
  mass: 0.5,
};

export const TIMING_FAST: WithTimingConfig = { duration: 150 };
export const TIMING: WithTimingConfig = { duration: 250 };
export const TIMING_SLOW: WithTimingConfig = { duration: 450 };
