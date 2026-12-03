import { Pressable, View } from 'react-native';
import { Check, Clock, Copy, Text, useNativeTheme } from '@mungini/ui-native';
import { useRecordNumber } from '@/hooks/common/useRecordNumber';

type Props = {
  posted: string;
  recordNumber: string;
};

export default function PostMeta({ posted, recordNumber }: Props) {
  const colors = useNativeTheme();
  const record = useRecordNumber(recordNumber);
  const CopyIcon = record.copied ? Check : Copy;

  return (
    <View className="flex-row items-center justify-between gap-3">
      {posted ? (
        <View className="min-w-0 flex-1 flex-row items-center gap-1.5">
          <Clock size={14} color={colors.mutedForeground} />
          <Text variant="label" color="muted" numberOfLines={1}>
            {posted}
          </Text>
        </View>
      ) : (
        <View className="flex-1" />
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${record.label} ${recordNumber}, ${record.buttonLabel}`}
        onPress={record.copy}
        className="flex-row items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1.5 duration-200 active:opacity-70"
      >
        <Text variant="labelMedium" style={{ fontFamily: record.valueFontFamily }}>
          {recordNumber}
        </Text>
        <CopyIcon size={13} color={record.copied ? colors.primary : colors.mutedForeground} />
      </Pressable>
    </View>
  );
}
