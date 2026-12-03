import { View } from 'react-native';
import AuthRegisterCodeStep from '@/components/auth/AuthRegisterCodeStep';
import AuthRegisterContactStep from '@/components/auth/AuthRegisterContactStep';
import AuthRegisterDetailsStep from '@/components/auth/AuthRegisterDetailsStep';
import AuthStepper from '@/components/auth/AuthStepper';
import { useAuthRegisterForm } from '@/hooks/auth/useAuthRegisterForm';

export default function AuthRegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const form = useAuthRegisterForm();
  const step = form.register.step;

  return (
    <View className="gap-3">
      <AuthStepper step={step} total={3} label={form.stepLabel} />
      {step === 1 ? <AuthRegisterContactStep /> : null}
      {step === 2 ? <AuthRegisterCodeStep /> : null}
      {step === 3 ? <AuthRegisterDetailsStep onSuccess={onSuccess} /> : null}
    </View>
  );
}
