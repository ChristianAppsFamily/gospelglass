import React, { useRef } from 'react';
import { StyleSheet, View } from 'react-native';

export default function Input({ begin, move, end }) {
  const active = useRef(null);
  const finish = () => {
    if (active.current !== null) end(active.current);
    active.current = null;
  };
  return (
    <View style={StyleSheet.absoluteFill} accessible={false} accessibilityElementsHidden
      onStartShouldSetResponder={() => true}
      onResponderGrant={({ nativeEvent }) => {
        const touch = nativeEvent.changedTouches[0] ?? nativeEvent;
        if (begin(touch.identifier, touch.pageX)) active.current = touch.identifier;
      }}
      onResponderMove={({ nativeEvent }) => {
        const touch = nativeEvent.touches.find(({ identifier }) => identifier === active.current);
        if (touch) move(touch.identifier, touch.pageX);
      }}
      onResponderEnd={({ nativeEvent }) => {
        const touch = nativeEvent.changedTouches.find(({ identifier }) => identifier === active.current);
        if (touch) {
          move(touch.identifier, touch.pageX);
          finish();
        }
      }}
      onResponderRelease={finish}
      onResponderTerminate={finish}
    />
  );
}
