import { forwardRef, useImperativeHandle } from 'react'
import { View, StyleSheet } from 'react-native'
import {
  RichText,
  Toolbar,
  useEditorBridge,
  TenTapStartKit,
  CoreBridge,
  PlaceholderBridge,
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

const editorTheme = {
  toolbar: {
    toolbarBody: {
      backgroundColor: '#111827',
      borderTopWidth: 1,
      borderTopColor: '#374151',
    },
    toolbarButton: {
      backgroundColor: '#1f2937',
      marginHorizontal: 4,
      marginVertical: 4,
      borderRadius: 10,
    },
    icon: {
      tintColor: '#f9fafb',
    },
    iconActive: {
      tintColor: '#60a5fa',
    },
    iconDisabled: {
      tintColor: '#6b7280',
    },
  },
  webview: {
    backgroundColor: '#ffffff',
  },
  webviewContainer: {},
}

export const RichTextEditor = forwardRef<RichTextEditorRef, Props>(
  ({ initialContent, placeholder, error }, ref) => {
    const editor = useEditorBridge({
      initialContent: initialContent || '<p></p>',
      avoidIosKeyboard: true,
      theme: editorTheme,
      bridgeExtensions: [
        ...TenTapStartKit,
        CoreBridge.configureCSS(lightCss),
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
        error && styles.containerError,
      ]}>
        <RichText editor={editor} style={styles.richText} />
        <Toolbar
          editor={editor}
          hidden={false}
          shouldHideDisabledToolbarItems={false}
        />
      </View>
    )
  },
)

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 2,
  },
  containerError: {
    borderColor: '#ef4444',
  },
  richText: {
    height: 200,
  },
})
