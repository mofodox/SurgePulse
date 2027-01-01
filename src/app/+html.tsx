import React from 'react';
import { ScrollViewStyleReset } from 'expo-router/html';

export default function RootHtml({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={{ backgroundColor: '#090D16' }}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        <meta name="theme-color" content="#090D16" />
        <ScrollViewStyleReset />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              html, body, #root {
                background-color: #090D16 !important;
                color: #F8FAFC;
                height: 100%;
                margin: 0;
                padding: 0;
              }
            `,
          }}
        />
      </head>
      <body style={{ backgroundColor: '#090D16' }}>{children}</body>
    </html>
  );
}
