import type { DataPoint, ChartSettings } from '~/types/chart';

export const getYAxisTicks = (settings: ChartSettings): number[] => {
  const tickCount = 5;
  const ticks: number[] = [];
  const dataRange = settings.yAxisMax - settings.yAxisMin;
  
  for (let i = 0; i <= tickCount; i++) {
    const value = settings.yAxisMin + (dataRange * i) / tickCount;
    ticks.push(Math.round(value * 10) / 10);
  }
  return ticks;
};

export const calculateBarHeight = (
  value: number,
  settings: ChartSettings,
  chartHeight: number
): number => {
  const dataRange = settings.yAxisMax - settings.yAxisMin;
  return Math.max(((value - settings.yAxisMin) / dataRange) * chartHeight, 5);
};

export const generateFileName = (title: string, extension: string = 'png'): string => {
  const cleanTitle = title.replace(/[^a-zA-Z0-9\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g, '_');
  return `${cleanTitle}_graph.${extension}`;
};

export const createSVGDataURL = (svgElement: SVGSVGElement): string => {
  const svgData = new XMLSerializer().serializeToString(svgElement);
  const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  return URL.createObjectURL(svgBlob);
};

export const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};