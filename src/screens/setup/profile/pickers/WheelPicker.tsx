import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, Animated, Easing, StyleSheet, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { palette, alpha } from '../../../../theme';

// Let the ScrollView lay out its content before the first scrollTo, or it lands at 0.
const INITIAL_SCROLL_DELAY_MS = 100;
// The selected value hops once the wheel has settled — feedback that it "took".
const NUDGE_DELAY_MS = 500;
const VISIBLE_ROWS = 3;

interface WheelPickerProps {
  data: (string | number)[];
  onValueChange: (value: string | number) => void;
  defaultValue?: string | number;
  itemHeight?: number;
  /** For several wheels sharing one row highlight drawn by the parent. */
  hideHighlight?: boolean;
}

export const WheelPicker: React.FC<WheelPickerProps> = ({ data, onValueChange, defaultValue, itemHeight = 60, hideHighlight = false }) => {
  const scrollRef = useRef<ScrollView>(null);
  const initialIndex = data.indexOf(defaultValue || data[0]);
  const [selectedIndex, setSelectedIndex] = useState(initialIndex !== -1 ? initialIndex : 0);
  const [nudgeAnim] = useState(() => new Animated.Value(0));

  // Mount-only: position the wheel on the default value. Re-running on every selection
  // would fight the user's own scroll.
  useEffect(() => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({ y: selectedIndex * itemHeight, animated: false });
    }, INITIAL_SCROLL_DELAY_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerNudge = () => {
    nudgeAnim.setValue(0);
    setTimeout(() => {
      Animated.sequence([
        Animated.timing(nudgeAnim, { toValue: -6, duration: 120, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.spring(nudgeAnim, { toValue: 0, friction: 4, tension: 180, useNativeDriver: true }),
      ]).start();
    }, NUDGE_DELAY_MS);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.y / itemHeight);
    if (index >= 0 && index < data.length) {
      setSelectedIndex(index);
      onValueChange(data[index]);
      triggerNudge();
    }
  };

  return (
    <View style={[wheelStyles.frame, { height: itemHeight * VISIBLE_ROWS }]}>
      {!hideHighlight && (
        <View style={[wheelStyles.highlight, wheelStyles.highlightRow, { height: itemHeight, top: itemHeight }]} />
      )}
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={itemHeight}
        decelerationRate="fast"
        onMomentumScrollEnd={handleScroll}
        contentContainerStyle={{ paddingVertical: itemHeight }}
      >
        {data.map((item, index) => (
          <View key={index} style={[wheelStyles.row, { height: itemHeight }]}>
            {index === selectedIndex ? (
              <Animated.Text style={[wheelStyles.text, wheelStyles.textSelected, { transform: [{ translateY: nudgeAnim }] }]}>
                {item}
              </Animated.Text>
            ) : (
              <Text style={wheelStyles.text}>{item}</Text>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export const wheelStyles = StyleSheet.create({
  frame: { overflow: 'hidden', justifyContent: 'center' },
  row: { justifyContent: 'center', alignItems: 'center' },
  highlight: {
    backgroundColor: alpha(palette.brand[600], 0.25),
    borderColor: palette.brand[500],
    borderWidth: 1.5,
    borderRadius: 16,
  },
  highlightRow: { position: 'absolute', left: 0, right: 0 },
  text: { color: palette.gray[500], fontSize: 24, fontWeight: '500' },
  textSelected: { color: palette.brand[500], fontSize: 26, fontWeight: '700' },
});
