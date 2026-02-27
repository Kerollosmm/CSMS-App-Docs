import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  themeVariables: {
    background: 'transparent',
    primaryColor: '#6366f1', // indigo-500
    primaryTextColor: '#e4e4e7', // zinc-200
    primaryBorderColor: '#27272a', // zinc-800
    lineColor: '#38bdf8', // sky-400
    secondaryColor: '#27272a',
    tertiaryColor: '#27272a',
    edgeLabelBackground: '#18181b',
    clusterBkg: '#27272a',
    titleColor: '#e4e4e7',
    nodeBorder: '#27272a',
    mainBkg: '#27272a',
    nodeTextColor: '#e4e4e7'
  },
  flowchart: { curve: 'basis', htmlLabels: true },
  sequence: { actorMargin: 50, messageMargin: 25, mirrorActors: false }
});

export function Mermaid({ chart, label }: { chart: string, label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string>('');

  useEffect(() => {
    const renderChart = async () => {
      try {
        const id = 'mermaid-svg-' + Math.random().toString(36).substring(7);
        const { svg } = await mermaid.render(id, chart);
        setSvgContent(svg);
      } catch (error) {
        console.error('Mermaid rendering failed', error);
      }
    };
    renderChart();
  }, [chart]);

  return (
    <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-6 my-8 shadow-sm">
      <div 
        ref={ref} 
        className="mermaid-container flex justify-center overflow-x-auto"
        dangerouslySetInnerHTML={{ __html: svgContent }} 
      />
      {label && (
        <div className="text-xs text-zinc-500 text-center mt-4 italic">
          {label}
        </div>
      )}
    </div>
  );
}
