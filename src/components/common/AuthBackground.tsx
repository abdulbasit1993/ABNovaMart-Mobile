import React from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Pattern,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { colors } from '../../theme';

/**
 * Mirrors the web auth layout: slate -> purple -> slate diagonal gradient,
 * three soft glowing orbs, and a faint dot-grid overlay.
 * Built with react-native-svg.
 */
const AuthBackground = () => {
  const { width, height } = useWindowDimensions();

  return (
    <Svg
      width={width}
      height={height}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Defs>
        <LinearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={colors.bgDark} />
          <Stop offset="0.5" stopColor={colors.bgMid} />
          <Stop offset="1" stopColor={colors.bgDark} />
        </LinearGradient>

        <RadialGradient id="glowPrimary" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={colors.primary} stopOpacity="0.35" />
          <Stop offset="1" stopColor={colors.primary} stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="glowPurple" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={colors.glowPurple} stopOpacity="0.25" />
          <Stop offset="1" stopColor={colors.glowPurple} stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="glowIndigo" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={colors.glowIndigo} stopOpacity="0.12" />
          <Stop offset="1" stopColor={colors.glowIndigo} stopOpacity="0" />
        </RadialGradient>

        <Pattern id="dots" patternUnits="userSpaceOnUse" width="40" height="40">
          <Circle cx="1" cy="1" r="1" fill="#FFFFFF" fillOpacity="0.15" />
        </Pattern>
      </Defs>

      <Rect width={width} height={height} fill="url(#bg)" />

      {/* Orbs */}
      <Circle cx={width} cy={0} r={230} fill="url(#glowPrimary)" />
      <Circle cx={0} cy={height} r={230} fill="url(#glowPurple)" />
      <Circle cx={width / 2} cy={height / 2} r={260} fill="url(#glowIndigo)" />

      {/* Dot grid */}
      <Rect width={width} height={height} fill="url(#dots)" opacity={0.2} />
    </Svg>
  );
};

export default AuthBackground;
