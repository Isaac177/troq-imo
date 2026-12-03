import { View } from 'react-native';

type Props = { step: number; total: number; label: string };

export default function AuthStepper({ step, total, label }: Props) {
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} className="flex-row gap-1.5">
      {Array.from({ length: total }, (_, index) => (
        <View key={index} className={`h-1 flex-1 rounded-full duration-300 ${index < step ? 'bg-primary' : 'bg-muted'}`} />
      ))}
    </View>
  );
}
