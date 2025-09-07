import { useState, useEffect, useRef, useCallback } from 'react';
import type { DataPoint, ChartSettings, ChartType } from '~/types/chart';
import { 
  getYAxisTicks, 
  calculateBarHeight, 
  generateFileName, 
  createSVGDataURL, 
  downloadBlob 
} from '~/utils/chart';

interface JokeChartProps {
  data: DataPoint[];
  title: string;
  type: ChartType;
  settings?: ChartSettings;
  onSettingsChange?: (settings: ChartSettings) => void;
}

const DEFAULT_SETTINGS: ChartSettings = {
  yAxisMin: 0,
  yAxisMax: 100,
  aspectRatio: 1.5,
  showGrid: true
};

export function JokeChart({ data, title, type, settings, onSettingsChange }: JokeChartProps) {
  const [manipulatedData, setManipulatedData] = useState<DataPoint[]>([]);
  const [chartSettings, setChartSettings] = useState<ChartSettings>(() => {
    if (settings) return settings;
    
    const maxVal = Math.max(...data.map(item => item.value));
    const minVal = Math.min(...data.map(item => item.value));
    
    return {
      ...DEFAULT_SETTINGS,
      yAxisMin: Math.max(0, minVal - Math.abs(minVal) * 0.1),
      yAxisMax: maxVal * 1.1
    };
  });
  
  const chartRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    setManipulatedData(
      data.map(item => ({
        ...item,
        displayHeight: item.displayHeight ?? item.value
      }))
    );
  }, [data]);

  useEffect(() => {
    if (!settings) {
      const maxVal = Math.max(...data.map(item => item.value));
      const minVal = Math.min(...data.map(item => item.value));
      setChartSettings(prev => ({
        ...prev,
        yAxisMin: Math.max(0, minVal - Math.abs(minVal) * 0.1),
        yAxisMax: maxVal * 1.1
      }));
    }
  }, [data, settings]);

  const updateSettings = useCallback((newSettings: Partial<ChartSettings>) => {
    const updated = { ...chartSettings, ...newSettings };
    setChartSettings(updated);
    onSettingsChange?.(updated);
  }, [chartSettings, onSettingsChange]);

  const downloadAsImage = useCallback(async () => {
    const filename = generateFileName(title);

    if (type === 'line' && svgRef.current) {
      await downloadSVGAsImage(svgRef.current, filename);
    } else if (type === 'bar') {
      await downloadBarChartAsImage(filename);
    }
  }, [type, title, manipulatedData, chartSettings]);

  const downloadSVGAsImage = async (svgElement: SVGSVGElement, filename: string) => {
    const url = createSVGDataURL(svgElement);
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    return new Promise<void>((resolve) => {
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx!.fillStyle = 'white';
        ctx!.fillRect(0, 0, canvas.width, canvas.height);
        ctx!.drawImage(img, 0, 0);
        
        canvas.toBlob((blob) => {
          if (blob) {
            downloadBlob(blob, filename);
          }
          resolve();
        });
        
        URL.revokeObjectURL(url);
      };
      
      img.src = url;
    });
  };

  const downloadBarChartAsImage = async (filename: string) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return;
    
    canvas.width = 600;
    canvas.height = 400;
    
    // 背景を白に設定
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // タイトル描画
    ctx.fillStyle = 'black';
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(title, canvas.width / 2, 30);
    
    const chartArea = {
      x: 80,
      y: 60,
      width: canvas.width - 120,
      height: 280
    };
    
    const yAxisTicks = getYAxisTicks(chartSettings);
    const dataRange = chartSettings.yAxisMax - chartSettings.yAxisMin;
    
    // Y軸ラベル描画
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'black';
    
    yAxisTicks.forEach((tick, index) => {
      const y = chartArea.y + chartArea.height - (index / (yAxisTicks.length - 1)) * chartArea.height;
      ctx.fillText(tick.toString(), chartArea.x - 10, y + 4);
      
      if (chartSettings.showGrid) {
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(chartArea.x, y);
        ctx.lineTo(chartArea.x + chartArea.width, y);
        ctx.stroke();
      }
    });
    
    // 棒グラフ描画
    const barWidth = Math.min(60, chartArea.width / manipulatedData.length * 0.8);
    const barSpacing = chartArea.width / manipulatedData.length;
    
    manipulatedData.forEach((item, index) => {
      const barHeight = ((item.value - chartSettings.yAxisMin) / dataRange) * chartArea.height;
      const x = chartArea.x + index * barSpacing + (barSpacing - barWidth) / 2;
      const y = chartArea.y + chartArea.height - barHeight;
      
      // 棒の描画
      ctx.fillStyle = '#3B82F6';
      ctx.fillRect(x, y, barWidth, barHeight);
      
      // 値ラベルの描画
      ctx.fillStyle = 'black';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(item.value.toString(), x + barWidth / 2, y - 5);
      
      // X軸ラベルの描画
      ctx.fillText(item.label, x + barWidth / 2, chartArea.y + chartArea.height + 20);
    });
    
    canvas.toBlob((blob) => {
      if (blob) {
        downloadBlob(blob, filename);
      }
    });
  };

  const maxValue = Math.max(...manipulatedData.map(item => item.value));
  const minValue = Math.min(...manipulatedData.map(item => item.value));

  if (type === 'bar') {
    return <BarChart 
      data={manipulatedData}
      title={title}
      settings={chartSettings}
      onSettingsChange={updateSettings}
      onDownload={downloadAsImage}
      chartRef={chartRef}
      maxValue={maxValue}
      minValue={minValue}
    />;
  }

  if (type === 'line') {
    return <LineChart 
      data={manipulatedData}
      title={title}
      settings={chartSettings}
      onSettingsChange={updateSettings}
      onDownload={downloadAsImage}
      svgRef={svgRef}
      maxValue={maxValue}
      minValue={minValue}
    />;
  }

  return null;
}

// BarChart サブコンポーネント
interface BarChartProps {
  data: DataPoint[];
  title: string;
  settings: ChartSettings;
  onSettingsChange: (settings: Partial<ChartSettings>) => void;
  onDownload: () => void;
  chartRef: React.RefObject<HTMLDivElement | null>;
  maxValue: number;
  minValue: number;
}

function BarChart({ 
  data, 
  title, 
  settings, 
  onSettingsChange, 
  onDownload, 
  chartRef,
  maxValue,
  minValue 
}: BarChartProps) {
  const chartHeight = 300;
  const yAxisTicks = getYAxisTicks(settings);

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg" ref={chartRef}>
      <ChartHeader title={title} onDownload={onDownload} />
      
      <SettingsPanel 
        settings={settings}
        onSettingsChange={onSettingsChange}
        maxValue={maxValue}
        minValue={minValue}
      />

      <div className="w-full overflow-x-auto">
        <div className="flex min-w-full">
          <YAxisLabels ticks={yAxisTicks} height={chartHeight} />
          
          <div className="flex-1 relative min-w-0">
            <div className="flex items-end justify-center space-x-4" style={{ height: `${chartHeight}px` }}>
              {data.map((item, index) => {
                const barHeight = calculateBarHeight(item.value, settings, chartHeight);
                
                return (
                  <div key={index} className="flex flex-col items-center min-w-0">
                    <div className="relative mb-2">
                      <div
                        className="bg-blue-500 w-12 transition-all duration-300 relative"
                        style={{ height: `${barHeight}px` }}
                        title={`実際の値: ${item.value}`}
                      >
                        <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-semibold text-gray-700">
                          {item.value}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-gray-600 text-center max-w-12 break-words leading-tight">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
            
            <GridLines 
              showGrid={settings.showGrid}
              ticks={yAxisTicks}
              height={chartHeight}
            />
          </div>
        </div>
      </div>
      
      <div className="mt-4 text-xs text-gray-500 text-center">
        Y軸の範囲を調整して印象操作の効果を確認できます
      </div>
    </div>
  );
}

// LineChart サブコンポーネント
interface LineChartProps {
  data: DataPoint[];
  title: string;
  settings: ChartSettings;
  onSettingsChange: (settings: Partial<ChartSettings>) => void;
  onDownload: () => void;
  svgRef: React.RefObject<SVGSVGElement | null>;
  maxValue: number;
  minValue: number;
}

function LineChart({ 
  data, 
  title, 
  settings, 
  onSettingsChange, 
  onDownload, 
  svgRef,
  maxValue,
  minValue 
}: LineChartProps) {
  const svgWidth = 500;
  const svgHeight = 300;
  const padding = 60;
  const yAxisTicks = getYAxisTicks(settings);
  const dataRange = settings.yAxisMax - settings.yAxisMin;

  const xStep = (svgWidth - 2 * padding) / Math.max(data.length - 1, 1);
  
  const displayPoints = data.map((item, index) => ({
    x: padding + index * xStep,
    y: svgHeight - padding - ((item.value - settings.yAxisMin) / dataRange) * (svgHeight - 2 * padding)
  }));

  const createPath = (points: {x: number, y: number}[]) => {
    return points.reduce((path, point, index) => {
      return index === 0 ? `M ${point.x} ${point.y}` : `${path} L ${point.x} ${point.y}`;
    }, '');
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <ChartHeader title={title} onDownload={onDownload} />
      
      <SettingsPanel 
        settings={settings}
        onSettingsChange={onSettingsChange}
        maxValue={maxValue}
        minValue={minValue}
      />

      <div className="w-full overflow-x-auto">
        <div className="flex justify-center min-w-full">
          <svg ref={svgRef} width={svgWidth} height={svgHeight} className="border" viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
            {/* Grid lines */}
            {settings.showGrid && yAxisTicks.map((tick, index) => {
              const y = svgHeight - padding - ((tick - settings.yAxisMin) / dataRange) * (svgHeight - 2 * padding);
              return (
                <g key={index}>
                  <line
                    x1={padding}
                    y1={y}
                    x2={svgWidth - padding}
                    y2={y}
                    stroke="#e5e7eb"
                    strokeWidth="1"
                  />
                  <text
                    x={padding - 5}
                    y={y + 4}
                    textAnchor="end"
                    className="text-xs fill-gray-600"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}
            
            {/* Chart line */}
            <path
              d={createPath(displayPoints)}
              fill="none"
              stroke="#3B82F6"
              strokeWidth="3"
            />
            
            {/* Data points */}
            {displayPoints.map((point, index) => (
              <g key={index}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="5"
                  fill="#3B82F6"
                >
                  <title>{`実際の値: ${data[index].value}`}</title>
                </circle>
                <text
                  x={point.x}
                  y={point.y - 12}
                  textAnchor="middle"
                  className="text-xs font-semibold fill-gray-700"
                >
                  {data[index].value}
                </text>
                <text
                  x={point.x}
                  y={svgHeight - padding + 15}
                  textAnchor="middle"
                  className="text-xs fill-gray-600"
                >
                  {data[index].label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
      
      <div className="mt-4 text-xs text-gray-500 text-center">
        Y軸の範囲を調整して印象操作の効果を確認できます
      </div>
    </div>
  );
}

// 共通コンポーネント
interface ChartHeaderProps {
  title: string;
  onDownload: () => void;
}

function ChartHeader({ title, onDownload }: ChartHeaderProps) {
  return (
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold text-center flex-1">{title}</h2>
      <button
        onClick={onDownload}
        className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 text-sm flex items-center gap-2"
        aria-label="グラフをPNG画像として保存"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        PNG保存
      </button>
    </div>
  );
}

interface SettingsPanelProps {
  settings: ChartSettings;
  onSettingsChange: (settings: Partial<ChartSettings>) => void;
  maxValue: number;
  minValue: number;
}

function SettingsPanel({ settings, onSettingsChange, maxValue, minValue }: SettingsPanelProps) {
  return (
    <div className="mb-6 p-4 bg-gray-50 rounded-lg">
      <h3 className="text-lg font-semibold mb-3">印象操作設定</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Y軸最小値: {settings.yAxisMin}
          </label>
          <input
            type="range"
            min="0"
            max={Math.max(0, minValue - 1)}
            step="1"
            value={settings.yAxisMin}
            onChange={(e) => onSettingsChange({ yAxisMin: Number(e.target.value) })}
            className="w-full"
            aria-label="Y軸最小値を調整"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Y軸最大値: {settings.yAxisMax}
          </label>
          <input
            type="range"
            min={maxValue}
            max={maxValue * 3}
            step="1"
            value={settings.yAxisMax}
            onChange={(e) => onSettingsChange({ yAxisMax: Number(e.target.value) })}
            className="w-full"
            aria-label="Y軸最大値を調整"
          />
        </div>
      </div>
      <div className="mt-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={settings.showGrid}
            onChange={(e) => onSettingsChange({ showGrid: e.target.checked })}
            className="mr-2"
            aria-label="グリッド線の表示を切り替え"
          />
          グリッド線を表示
        </label>
      </div>
    </div>
  );
}

interface YAxisLabelsProps {
  ticks: number[];
  height: number;
}

function YAxisLabels({ ticks, height }: YAxisLabelsProps) {
  return (
    <div className="flex flex-col-reverse justify-between mr-3 flex-shrink-0" style={{ height: `${height}px` }}>
      {ticks.map((tick, index) => (
        <div key={index} className="text-xs text-gray-600 text-right pr-1">
          {tick}
        </div>
      ))}
    </div>
  );
}

interface GridLinesProps {
  showGrid: boolean;
  ticks: number[];
  height: number;
}

function GridLines({ showGrid, ticks, height }: GridLinesProps) {
  if (!showGrid) return null;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {ticks.map((_, index) => (
        <div
          key={index}
          className="absolute w-full border-t border-gray-200"
          style={{ bottom: `${(index / (ticks.length - 1)) * height}px` }}
        />
      ))}
    </div>
  );
}