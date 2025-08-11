import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const position = searchParams.get("position") || "bottom-right";
  const theme = searchParams.get("theme") || "dark";

  const positions = {
    "bottom-right": "bottom: 16px; right: 16px;",
    "bottom-left": "bottom: 16px; left: 16px;",
    "top-right": "top: 16px; right: 16px;",
    "top-left": "top: 16px; left: 16px;",
    inline: "",
  };

  const themes = {
    dark: {
      style: "background: black; color: white;",
      logo: "https://kfqoxkicfiolulmzssyl.supabase.co/storage/v1/object/public/internal/1nooon-logo-white.png",
    },
    light: {
      style: "background: white; color: black; border: 1px solid #eee;",
      logo: "https://kfqoxkicfiolulmzssyl.supabase.co/storage/v1/object/public/internal/2nooon-logo-black.png",
    },
  };

  // Add default styles with smaller dimensions
  const defaultStyles = {
    width: "180px", // Control overall width
    padding: "8px 12px", // Smaller padding
    fontSize: "10px", // Smaller font
    logoHeight: "16px", // Smaller logo
  };

  const script = `
    (function() {
      const fontLink = document.createElement('link');
      fontLink.href = "https://fonts.googleapis.com/css2?family=Playwrite+AU+SA:wght@100..400&display=swap";
      fontLink.rel = 'stylesheet';
      document.head.appendChild(fontLink);

      const badge = document.createElement('div');
      const widgetPosition = "${position}";
      const positions = ${JSON.stringify(positions)};
      const themes = ${JSON.stringify(themes)};
      const currentTheme = "${theme}";
      const styles = ${JSON.stringify(defaultStyles)};

      badge.innerHTML = \`
        <a 
          href="https://nooon.life" 
          target="_blank"
          rel="noopener noreferrer"
          style="
            \${widgetPosition === 'inline' ? '' : 'position: fixed;'}
            \${positions[widgetPosition]}
            \${widgetPosition === 'inline' ? 'display: inline-block;' : 'z-index: 9999;'}
            \${themes[currentTheme].style}
            width: \${styles.width};
            padding: \${styles.padding};
            border-radius: 8px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 4px;
            font-family: "Playwrite AU SA", Roboto, sans-serif;
            text-decoration: none;
          "
        >
          <span style="font-size: \${styles.fontSize}; line-height: 1.2;">APPLY FOR INFLUENCER</span>
          <span style="font-size: \${styles.fontSize}; line-height: 1.2;">COLLABORATION</span>
          <img src="\${themes[currentTheme].logo}" alt="Nooon" style="height: \${styles.logoHeight};" />
        </a>
      \`;
      
      if (widgetPosition === 'inline') {
        const container = document.getElementById('nooon-widget-container');
        if (container) {
          container.appendChild(badge);
        }
      } else {
        document.body.appendChild(badge);
      }
    })();
  `;

  return new NextResponse(script, {
    headers: {
      "Content-Type": "application/javascript",
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
      Expires: "0",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
