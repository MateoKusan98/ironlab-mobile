import React, { useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { palette, alpha } from '../../../theme';

const ITEM_HEIGHT = 60;

export const DurationWheel = ({
  data,
  value,
  onValueChange,
}: {
  data: number[];
  value: number;
  onValueChange: (v: number) => void;
}) => {
  const scrollRef = useRef<ScrollView>(null);
  const initialIndex = data.indexOf(value);
  const [selectedIndex, setSelectedIndex] = useState(initialIndex !== -1 ? initialIndex : 0);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    if (index >= 0 && index < data.length) {
      setSelectedIndex(index);
      onValueChange(data[index]);
    }
  };

  return (
    <View style={wheel.container}>
      <View style={wheel.highlight} />
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        onMomentumScrollEnd={handleScroll}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
        onLayout={() => {
          scrollRef.current?.scrollTo({ y: selectedIndex * ITEM_HEIGHT, animated: false });
        }}
      >
        {data.map((item, idx) => (
          <View key={item} style={wheel.item}>
            <Text style={[wheel.text, idx === selectedIndex && wheel.textSelected]}>
              {item}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const wheel = StyleSheet.create({
  container: {
    height: ITEM_HEIGHT * 3,
    overflow: 'hidden',
    justifyContent: 'center',
    width: 200,
    alignSelf: 'center',
  },
  highlight: {
    position: 'absolute',
    top: ITEM_HEIGHT,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    backgroundColor: alpha(palette.brand[600], 0.15),
    borderColor: palette.brand[500],
    borderWidth: 1.5,
    borderRadius: 14,
    zIndex: 1,
  },
  item: { height: ITEM_HEIGHT, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 28, color: palette.gray[500], fontWeight: '500' },
  textSelected: { fontSize: 32, color: palette.brand[500], fontWeight: '800' },
});
