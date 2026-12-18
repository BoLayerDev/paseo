import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Text,
  View,
  type NativeSyntheticEvent,
  type TextInputKeyPressEventData,
} from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { Button } from "@/components/ui/button";
import { FormTextInput } from "@/components/ui/form-field";
import type { PendingQuote } from "@/stores/quote-draft-store";

interface QuoteNoteEditorProps {
  pending: PendingQuote;
  initialNote?: string;
  onCancel: () => void;
  onAdd: (note: string) => void;
}

/**
 * The note step between selecting a passage and getting its pill. It sits in the
 * composer, so typing, dictation and keyboard insets behave like a normal message.
 * Enter adds the quote; Shift+Enter keeps a line break.
 */
export function QuoteNoteEditor({
  pending,
  initialNote = "",
  onCancel,
  onAdd,
}: QuoteNoteEditorProps) {
  const { t } = useTranslation();
  const [note, setNote] = useState(initialNote);
  const add = useCallback(() => onAdd(note), [note, onAdd]);
  const handleKeyPress = useCallback(
    (event: NativeSyntheticEvent<TextInputKeyPressEventData>) => {
      const { key } = event.nativeEvent;
      const { shiftKey } = event.nativeEvent as TextInputKeyPressEventData & {
        shiftKey?: boolean;
      };
      if (key === "Enter" && !shiftKey) {
        event.preventDefault();
        add();
        return;
      }
      if (key === "Escape") onCancel();
    },
    [add, onCancel],
  );
  return (
    <View style={styles.card} testID="composer-quote-note-editor">
      <Text style={styles.quote} numberOfLines={2}>
        {pending.quote}
      </Text>
      <FormTextInput
        testID="composer-quote-note-input"
        appearance="flush"
        onChangeText={setNote}
        placeholder={t("composer.attachments.quoteNotePlaceholder")}
        multiline
        autoFocus
        onKeyPress={handleKeyPress}
      />
      <View style={styles.actions}>
        <Button variant="ghost" size="sm" onPress={onCancel}>
          {t("common.actions.cancel")}
        </Button>
        <Button variant="default" size="sm" onPress={add}>
          {t("common.actions.save")}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: {
    gap: theme.spacing[1.5],
    paddingHorizontal: theme.spacing[2],
    paddingVertical: theme.spacing[1.5],
    borderWidth: theme.borderWidth[1],
    borderColor: theme.colors.border,
    borderRadius: 10,
    marginBottom: theme.spacing[1.5],
  },
  quote: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.foregroundMuted,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: theme.spacing[2],
  },
}));
