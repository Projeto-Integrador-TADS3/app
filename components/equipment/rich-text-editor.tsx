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
  onChange?: () => void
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
      backgroundColor: '#ffffff',
      borderTopWidth: 1,
      borderTopColor: '#e5e7eb',
    },
    toolbarButton: {
      backgroundColor: '#ffffff',
      marginHorizontal: 4,
      marginVertical: 4,
      borderRadius: 10,
    },
    icon: {
      tintColor: '#111827',
    },
    iconActive: {
      tintColor: '#111827',
    },
    iconDisabled: {
      tintColor: '#9ca3af',
    },
    iconWrapper: {
      backgroundColor: '#ffffff',
      borderRadius: 8,
    },
    iconWrapperActive: {
      backgroundColor: '#e5e7eb',
      borderRadius: 8,
    },
    iconWrapperDisabled: {
      opacity: 0.35,
    },
    hidden: {
      display: 'none',
    },
    keyboardAvoidingView: {
      position: 'absolute',
      width: '100%',
      bottom: 0,
    },
    linkBarTheme: {
      addLinkContainer: {
        flex: 1,
        flexDirection: 'row',
        height: 44,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderTopColor: '#e5e7eb',
        borderBottomColor: '#e5e7eb',
        backgroundColor: '#ffffff',
        padding: 4,
        paddingHorizontal: 8,
        alignItems: 'center',
        justifyContent: 'center',
      },
      linkInput: {
        paddingLeft: 12,
        paddingTop: 1,
        paddingBottom: 1,
        paddingRight: 12,
        flex: 1,
        color: '#111827',
      },
      placeholderTextColor: '#6b7280',
      doneButton: {
        backgroundColor: '#f3f4f6',
        justifyContent: 'center',
        height: 32,
        padding: 8,
        borderRadius: 4,
      },
      doneButtonText: {
        color: '#111827',
      },
      linkToolbarButton: {
        paddingHorizontal: 0,
      },
    },
  },
  webview: {
    backgroundColor: '#ffffff',
  },
  webviewContainer: {},
}

export const RichTextEditor = forwardRef<RichTextEditorRef, Props>(
  ({ initialContent, placeholder, error, onChange }, ref) => {
    const editor = useEditorBridge({
      initialContent: initialContent || '<p></p>',
      avoidIosKeyboard: true,
      onChange,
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
