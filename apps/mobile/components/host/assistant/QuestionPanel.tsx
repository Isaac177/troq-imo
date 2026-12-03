import { Pressable, TextInput, View } from 'react-native';
import { Button, Text, useNativeTheme } from '@mungini/ui-native';
import type { QuestionFormView } from '@/hooks/host/assistant/useQuestionForm';

type Props = { form: QuestionFormView };

export default function QuestionPanel({ form }: Props) {
  const colors = useNativeTheme();
  if (form.questions.length === 0) return null;

  return (
    <View className="mx-4 gap-3 rounded-2xl bg-card p-3">
      <Text variant="bodySemibold">{form.labels.title}</Text>
      {form.questions.map((question) => {
        const value = form.values[question.id];
        const choice = question.inputKind === 'SINGLE' || question.inputKind === 'MULTI';
        const flagged = form.flagged.includes(question.id);
        return (
          <View key={question.id} className="gap-2">
            <Text variant="body">{question.prompt}</Text>
            {choice ? (
              <View className="flex-row flex-wrap gap-2">
                {question.options.map((option) => {
                  const selected = Array.isArray(value) ? value.includes(option.value) : value === option.value;
                  return (
                    <Pressable key={option.value} accessibilityRole="button" onPress={() => (question.inputKind === 'MULTI' ? form.toggle(question.id, option.value) : form.setValue(question.id, option.value))} className={`h-8 justify-center rounded-full border px-3 duration-200 active:opacity-70 ${selected ? 'border-primary bg-primary' : 'border-border bg-background'}`}>
                      <Text variant="label" color={selected ? 'onPrimary' : 'default'}>
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <TextInput
                accessibilityLabel={question.prompt}
                value={typeof value === 'string' ? value : ''}
                onChangeText={(text) => form.setValue(question.id, text)}
                keyboardType={question.inputKind === 'NUMBER' ? 'decimal-pad' : 'default'}
                placeholder={question.inputKind === 'NUMBER' ? form.labels.number : form.labels.text}
                placeholderTextColor={colors.mutedForeground}
                selectionColor={colors.primary}
                className={`h-10 rounded-lg border bg-background px-3 text-body text-foreground duration-200 ${flagged ? 'border-destructive' : 'border-border'}`}
              />
            )}
          </View>
        );
      })}
      {form.message ? (
        <Text variant="label" color="destructive" accessibilityRole="alert">
          {form.message}
        </Text>
      ) : null}
      <Button label={form.labels.submit} loading={form.submitting} onPress={form.submit} fullWidth />
    </View>
  );
}
