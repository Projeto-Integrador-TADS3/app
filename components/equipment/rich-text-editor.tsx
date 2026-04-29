import { forwardRef, useImperativeHandle } from 'react'
import { View, useColorScheme, StyleSheet } from 'react-native'
import {
  RichText,
  Toolbar,
  useEditorBridge,
  TenTapStartKit,
  CoreBridge,
  PlaceholderBridge,
  darkEditorTheme,
  darkEditorCss,
} from '@10play/tentap-editor'

export type RichTextEditorRef = {
  getHTML: () => Promise<string>
}

type Props = {
  initialContent?: string
  placeholder?: string
  error?: boolean
}

const lightCss = `
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    color: #1a1a1a;
    padding: 8px 12px;
    margin: 0;
    background-color: transparent;
  }
  .ProseMirror { outline: none; }
  .ProseMirror p.is-editor-empty:first-child::before {
    color: #999;
    float: left;
    pointer-events: none;
    height: 0;
  }
`

const darkToolbarCss = `
  .toolbar { background-color: #1C1C1E !important; }
  .toolbar-icon { color: #e5e5e5 !important; fill: #e5e5e5 !important; }
  .toolbar-icon.active { color: #3b82f6 !important; fill: #3b82f6 !important; }
  .toolbar-separator { background-color: #374151 !important; }
`

export const RichTextEditor = forwardRef<RichTextEditorRef, Props>(
  ({ initialContent, placeholder, error }, ref) => {
    const colorScheme = useColorScheme()
    const isDark = colorScheme === 'dark'

    const editor = useEditorBridge({
      initialContent: initialContent || '<p></p>',
      avoidIosKeyboard: true,
      theme: isDark ? darkEditorTheme : undefined,
      bridgeExtensions: [
        ...TenTapStartKit,
        CoreBridge.configureCSS(isDark ? darkEditorCss + darkToolbarCss : lightCss),
        PlaceholderBridge.configureExtension({
          placeholder: placeholder || '',
        }),
      ],
    })

    useImperativeHandle(ref, () => ({
      getHTML: () => editor.getHTML(),
    }))

    return (
      <View style={[
        styles.container,
        isDark && styles.containerDark,
        error && styles.containerError,
      ]}>
        <RichText editor={editor} style={styles.richText} />
        <Toolbar editor={editor} hidden={false} />
      </View>
    )
  },
)

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  },
  containerDark: {
    borderColor: '#374151',
    backgroundColor: '#1C1C1E',
  },
  containerError: {
    borderColor: '#ef4444',
  },
  richText: {
    height: 200,
  },
})
