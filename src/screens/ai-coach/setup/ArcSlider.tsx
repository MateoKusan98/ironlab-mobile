import React, { useLayoutEffect, useRef, useState } from 'react';
import { View, StyleSheet, Dimensions, PanResponder } from 'react-native';
import Svg, { Path, Line } from 'react-native-svg';
import { theme, palette } from '../../../theme';

const { width } = Dimensions.get('window');

const ARC_SIZE = width - 48;
const SVG_H = ARC_SIZE * 0.95;
const CX = ARC_SIZE * 0.85;   // right side — arc curves on the left
const CY = SVG_H * 0.98;      // near bottom
const RADIUS = ARC_SIZE * 0.80;
const START_ANGLE = 175;       // level 1: lower-left
const END_ANGLE = 275;         // level 5: upper-right
const LEVEL_COUNT = 5;
const TRACK_WIDTH = 10;
const THUMB_SIZE = 48;
// Tick marks straddle the track: further in than out, so they read as notches.
const TICK_INNER = 14;
const TICK_OUTER = 6;
const LEVELS = Array.from({ length: LEVEL_COUNT }, (_, i) => i + 1);

const degToRad = (deg: number) => (deg * Math.PI) / 180;

const angleForLevel = (level: number) => {
  return START_ANGLE + ((level - 1) / (LEVEL_COUNT - 1)) * (END_ANGLE - START_ANGLE);
};

const pointOnArc = (angleDeg: number) => ({
  x: CX + RADIUS * Math.cos(degToRad(angleDeg)),
  y: CY + RADIUS * Math.sin(degToRad(angleDeg)),
});

const describeArc = (fromDeg: number, toDeg: number) => {
  const start = pointOnArc(fromDeg);
  const end = pointOnArc(toDeg);
  const span = ((toDeg - fromDeg) + 360) % 360;
  const largeArc = span > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y}`;
};

/**
 * 1–5 intensity on a quarter-circle arc. Touch anywhere near it and drag: the angle
 * from the arc's centre snaps to the nearest level, so a sloppy thumb still lands.
 */
export const ArcSlider = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => {
  // The responder is created once, so it reaches the latest onChange through a ref.
  const onChangeRef = useRef(onChange);
  useLayoutEffect(() => {
    onChangeRef.current = onChange;
  });
  const startTouchRef = useRef({ x: 0, y: 0 });

  const activeAngle = angleForLevel(value);
  const thumbPt = pointOnArc(activeAngle);

  const resolveLevel = (x: number, y: number) => {
    const dx = x - CX;
    const dy = y - CY;
    let angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (angleDeg < 0) angleDeg += 360;
    const clamped = Math.max(START_ANGLE, Math.min(END_ANGLE, angleDeg));
    const ratio = (clamped - START_ANGLE) / (END_ANGLE - START_ANGLE);
    return Math.max(1, Math.min(LEVEL_COUNT, Math.round(ratio * (LEVEL_COUNT - 1)) + 1));
  };

  // The refs are read inside the gesture handlers, never during render; the rule cannot
  // see through PanResponder.create.
  // eslint-disable-next-line react-hooks/refs
  const [panResponder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        const { locationX, locationY } = e.nativeEvent;
        startTouchRef.current = { x: locationX, y: locationY };
        onChangeRef.current(resolveLevel(locationX, locationY));
      },
      onPanResponderMove: (_e, gestureState) => {
        const x = startTouchRef.current.x + gestureState.dx;
        const y = startTouchRef.current.y + gestureState.dy;
        onChangeRef.current(resolveLevel(x, y));
      },
    }),
  );

  return (
    <View
      style={arcStyles.frame}
      collapsable={false}
      {...panResponder.panHandlers}
    >
      <Svg width={ARC_SIZE} height={SVG_H} pointerEvents="none">
        <Path d={describeArc(START_ANGLE, END_ANGLE)} stroke={theme.surface.track} strokeWidth={TRACK_WIDTH} fill="none" strokeLinecap="round" />
        <Path d={describeArc(START_ANGLE, activeAngle)} stroke={palette.brand[600]} strokeWidth={TRACK_WIDTH} fill="none" strokeLinecap="round" />
        {LEVELS.map((lvl) => {
          const ang = angleForLevel(lvl);
          const inner = { x: CX + (RADIUS - TICK_INNER) * Math.cos(degToRad(ang)), y: CY + (RADIUS - TICK_INNER) * Math.sin(degToRad(ang)) };
          const outer = { x: CX + (RADIUS + TICK_OUTER) * Math.cos(degToRad(ang)), y: CY + (RADIUS + TICK_OUTER) * Math.sin(degToRad(ang)) };
          return (
            <Line key={lvl} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y}
              stroke={lvl <= value ? palette.brand[600] : palette.mono[44]} strokeWidth={lvl === value ? 3 : 2} strokeLinecap="round" />
          );
        })}
      </Svg>
      {/* Visual thumb — non-interactive */}
      <View style={[arcStyles.thumb, { left: thumbPt.x - THUMB_SIZE / 2, top: thumbPt.y - THUMB_SIZE / 2 }]} pointerEvents="none">
        {/* 4-arrow drag icon */}
        <View style={arcStyles.dragIcon}>
          <View style={arcStyles.dragRow}>
            <View style={arcStyles.arrowUp} />
          </View>
          <View style={arcStyles.dragMiddleRow}>
            <View style={arcStyles.arrowLeft} />
            <View style={arcStyles.dragCenter} />
            <View style={arcStyles.arrowRight} />
          </View>
          <View style={arcStyles.dragRow}>
            <View style={arcStyles.arrowDown} />
          </View>
        </View>
      </View>
    </View>
  );
};

const A = 5; // arrow size
const arcStyles = StyleSheet.create({
  frame: { width: ARC_SIZE, height: SVG_H },
  thumb: {
    position: 'absolute',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: palette.brand[600],
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: palette.brand[600],
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  },
  dragIcon: { alignItems: 'center', gap: 2 },
  dragRow: { alignItems: 'center' },
  dragMiddleRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  dragCenter: { width: 4, height: 4, borderRadius: 2, backgroundColor: palette.white },
  arrowUp: { width: 0, height: 0, borderLeftWidth: A, borderRightWidth: A, borderBottomWidth: A * 1.4, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: palette.white },
  arrowDown: { width: 0, height: 0, borderLeftWidth: A, borderRightWidth: A, borderTopWidth: A * 1.4, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: palette.white },
  arrowLeft: { width: 0, height: 0, borderTopWidth: A, borderBottomWidth: A, borderRightWidth: A * 1.4, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderRightColor: palette.white },
  arrowRight: { width: 0, height: 0, borderTopWidth: A, borderBottomWidth: A, borderLeftWidth: A * 1.4, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: palette.white },
});
