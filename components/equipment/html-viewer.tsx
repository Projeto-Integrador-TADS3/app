import { useState, useCallback } from 'react'
import { useColorScheme } from 'react-native'
import WebView from 'react-native-webview'

type Props = {
  html: string
}

export function HtmlViewer({ html }: Props) {
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'
  const [contentHeight, setContentHeight] = useState(44)

  const styledHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          font-size: 14px;
          line-height: 1.5;
          color: ${isDark ? '#e5e5e5' : '#1a1a1a'};
          background-color: transparent;
        }
        p { margin-bottom: 8px; }
        p:last-child { margin-bottom: 0; }
        ul, ol { padding-left: 20px; margin-bottom: 8px; }
        strong, b { font-weight: 600; }
      </style>
    </head>
    <body>${html}</body>
    <script>
      const h = document.body.scrollHeight;
      window.ReactNativeWebView.postMessage(String(h));
    </script>
    </html>
  `

  return (
    <WebView
      source={{ html: styledHtml }}
      scrollEnabled={false}
      showsVerticalScrollIndicator={false}
      onMessage={useCallback((e: any) => {
        const h = Number(e.nativeEvent.data)
        if (h > 0) setContentHeight(h + 8)
      }, [])}
      style={{ height: contentHeight, backgroundColor: 'transparent' }}
    />
  )
}
