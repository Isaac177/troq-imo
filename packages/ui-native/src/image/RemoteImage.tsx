import { useContext } from 'react';
import { View } from 'react-native';
import { StyledImage } from '../styled/styledComponents';
import { Text } from '../text/Text';
import { MediaUrlContext } from './MediaUrlContext';

type RemoteImageProps = {
  uri: string | null | undefined;
  label: string;
  fallback: string;
  className?: string;
};

export const RemoteImage = ({ uri, label, fallback, className }: RemoteImageProps) => {
  const resolve = useContext(MediaUrlContext);

  return (
    <View className={`overflow-hidden bg-muted ${className ?? ''}`}>
      {uri ? (
        <StyledImage
          className="size-full"
          source={{ uri: resolve(uri) }}
          accessibilityLabel={label}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
        />
      ) : (
        <View className="size-full items-center justify-center">
          <Text variant="label" color="muted">
            {fallback}
          </Text>
        </View>
      )}
    </View>
  );
};
