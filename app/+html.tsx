import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

// HTML-Gerüst für die Web-Version (nur beim Web-Export, nicht in der iOS/Android-App).
// Sorgt dafür, dass die Seite auf dem iPhone wie eine App wirkt:
// Vollbild vom Homescreen, kein Zoomen, kein Gummiband-Scrollen.
// Wichtig: headNodes und bodyNodes enthalten die App-Skripte – nicht entfernen.

const BASE = '/spielabend';

const globalCss = `
html, body, #root { height: 100%; background-color: #111111; }
body {
  overscroll-behavior: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
}
input, textarea { -webkit-user-select: text; user-select: text; font-size: 17px; }
`;

// Safari ignoriert user-scalable=no teilweise, deshalb Pinch-Gesten zusätzlich blockieren.
const blockZoom = `
document.addEventListener('gesturestart', function (e) { e.preventDefault(); }, { passive: false });
document.addEventListener('gesturechange', function (e) { e.preventDefault(); }, { passive: false });
`;

export default function Root({ children }: PropsWithChildren) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();
  return (
    <html lang="de" {...htmlAttributes}>
      <head>
        {headNodes}
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"
        />
        <meta name="theme-color" content="#111111" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Spielabend" />
        <link rel="manifest" href={`${BASE}/manifest.json`} />
        <link rel="apple-touch-icon" href={`${BASE}/icon-180.png`} />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: globalCss }} />
        <script dangerouslySetInnerHTML={{ __html: blockZoom }} />
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
