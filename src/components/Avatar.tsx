import React from 'react';
import { Image, StyleSheet, Text, View, ViewStyle, StyleProp } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeProvider';
import { initials, randomColor } from '../utils/formatters';

interface AvatarProps {
  uri?: string;
  name?: string;
  size?: number;
  ring?: boolean;
  online?: boolean;
  style?: StyleProp<ViewStyle>;
  seed?: number;
}

export const Avatar: React.FC<AvatarProps> = ({
  uri,
  name = '',
  size = 48,
  ring,
  online,
  style,
  seed,
}) => {
  const { palette } = useTheme();
  const content = uri ? (
    <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} />
  ) : (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: randomColor(seed ?? (name.length + (name.charCodeAt(0) || 1))),
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: size * 0.36 }}>{initials(name)}</Text>
    </View>
  );

  return (
    <View style={[{ width: size + (ring ? 6 : 0), height: size + (ring ? 6 : 0) }, style]}>
      {ring ? (
        <LinearGradient
          colors={palette.gradientLove}
          style={{
            position: 'absolute',
            width: size + 6,
            height: size + 6,
            borderRadius: (size + 6) / 2,
          }}
        />
      ) : null}
      <View
        style={{
          position: ring ? 'absolute' : 'relative',
          top: ring ? 3 : 0,
          left: ring ? 3 : 0,
          borderRadius: size / 2,
          backgroundColor: palette.surface,
          padding: 0,
        }}
      >
        {content}
      </View>
      {online ? (
        <View
          style={[
            styles.online,
            {
              width: size * 0.26,
              height: size * 0.26,
              borderRadius: size * 0.13,
              borderColor: palette.surface,
              backgroundColor: palette.success,
              right: ring ? 2 : 0,
              bottom: ring ? 2 : 0,
            },
          ]}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  online: {
    position: 'absolute',
    borderWidth: 2,
  },
});
