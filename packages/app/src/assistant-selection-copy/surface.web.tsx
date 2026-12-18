import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { useTranslation } from "react-i18next";
import { useQuoteSelection } from "@/chat-selection/quote-selection";
import { createAssistantSelectionClipboardContent } from "./content.web";

interface AssistantSelectionCopySurfaceProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

const DISPLAY_CONTENTS: CSSProperties = { display: "contents" };

interface WebSelection {
  text: string;
  top: number;
  left: number;
}

const QUOTE_BUTTON_STYLE: CSSProperties = {
  position: "fixed",
  zIndex: 1000,
  padding: "6px 10px",
  borderRadius: 8,
  border: "1px solid rgba(127, 127, 127, 0.35)",
  background: "Canvas",
  color: "CanvasText",
  font: "inherit",
  fontSize: 13,
  cursor: "pointer",
};

export function AssistantSelectionCopySurface({
  children,
  style,
}: AssistantSelectionCopySurfaceProps) {
  const { t } = useTranslation();
  const quoteSelection = useQuoteSelection();
  const containerRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<WebSelection | null>(null);

  useEffect(() => {
    if (!quoteSelection) return;
    const readSelection = () => {
      const container = containerRef.current;
      const current = window.getSelection();
      if (
        !container ||
        !current ||
        current.isCollapsed ||
        current.rangeCount === 0 ||
        !current.toString().trim()
      ) {
        setSelection(null);
        return;
      }
      const range = current.getRangeAt(0);
      if (!container.contains(range.commonAncestorContainer)) {
        setSelection(null);
        return;
      }
      const rect = range.getBoundingClientRect();
      setSelection({
        text: current.toString(),
        top: Math.max(8, rect.top - 42),
        left: Math.max(8, rect.left),
      });
    };
    document.addEventListener("selectionchange", readSelection);
    return () => document.removeEventListener("selectionchange", readSelection);
  }, [quoteSelection]);

  const handleCopy = useCallback((event: ClipboardEvent<HTMLDivElement>) => {
    const content = createAssistantSelectionClipboardContent(window.getSelection());
    if (!content) {
      return;
    }

    event.preventDefault();
    event.clipboardData.setData("text/plain", content.plainText);
    event.clipboardData.setData("text/html", content.html);
  }, []);

  const handleQuote = useCallback(() => {
    if (!selection || !quoteSelection) return;
    quoteSelection.onQuote({ quote: selection.text });
    window.getSelection()?.removeAllRanges();
    setSelection(null);
  }, [quoteSelection, selection]);

  const keepSelection = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  }, []);

  const quoteButtonStyle = useMemo<CSSProperties>(
    () => ({
      ...QUOTE_BUTTON_STYLE,
      top: selection?.top ?? 0,
      left: selection?.left ?? 0,
    }),
    [selection],
  );

  return (
    <div ref={containerRef} onCopy={handleCopy} style={DISPLAY_CONTENTS}>
      <View style={style}>{children}</View>
      {selection && quoteSelection ? (
        <button
          type="button"
          onMouseDown={keepSelection}
          onClick={handleQuote}
          style={quoteButtonStyle}
        >
          {t("composer.attachments.quoteAction")}
        </button>
      ) : null}
    </div>
  );
}
