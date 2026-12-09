import React, { useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { theme, palette } from '../../../../theme';
import { range } from '../profileSetup';

const SCREEN_WIDTH = Dimensions.get('window').width;
const TICK_SPACING = 15;
const LABEL_EVERY = 10;
const INITIAL_SCROLL_DELAY_MS = 100;

type Props = { value: number; onValueChange: (v: number) => void; min: number; max: number };

/** Horizontal ruler, one tick per unit, centred under a fixed pointer. */
export const RulerPicker: React.FC<Props> = ({ value, onValueChange, min, max }) => {
  const scrollRef = useRef<ScrollView>(null);

  // Mount-only, for the same reason as WheelPicker: never fight the user's scroll.
  useEffect(() => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ x: (value - min) * TICK_SPACING, animated: false });
    }, INITIAL_SCROLL_DELAY_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newValue = min + Math.round(event.nativeEvent.contentOffset.x / TICK_SPACING);
    if (newValue >= min && newValue <= max && newValue !== value) onValueChange(newValue);
  };

  return (
    <View style={rulerStyles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={TICK_SPACING}
        decelerationRate="fast"
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={rulerStyles.content}
      >
        {range(min, max).map((v) => (
          <View key={v} style={rulerStyles.tick}>
            <View style={[rulerStyles.tickLine, v % LABEL_EVERY === 0 ? rulerStyles.tickMajor : null]} />
            {v % LABEL_EVERY === 0 && <Text style={rulerStyles.tickText}>{v}</Text>}
          </View>
        ))}
      </ScrollView>
      <View style={rulerStyles.pointer} />
    </View>
  );
};

const rulerStyles = StyleSheet.create({
  container: { height: 100, marginTop: 40, position: 'relative' },
  // Half-screen padding each side lets the first and last tick reach the centre pointer.
  content: { paddingHorizontal: SCREEN_WIDTH / 2 - TICK_SPACING / 2 },
  tick: { width: TICK_SPACING, alignItems: 'center', justifyContent: 'flex-end' },
  tickLine: { width: 1, height: 24, backgroundColor: theme.glass.fillStrong, marginHorizontal: 7 },
  tickMajor: { height: 48, backgroundColor: palette.brand[600], width: 3, borderRadius: 2 },
  pointer: { position: 'absolute', width: 3, height: 48, backgroundColor: palette.brand[500], left: SCREEN_WIDTH / 2 - 1.5, bottom: 0, borderRadius: 2 },
  tickText: { color: palette.gray[500], fontSize: 10, position: 'absolute', bottom: -15, width: 30, textAlign: 'center', left: -15 },
});
