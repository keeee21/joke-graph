import { useState, useCallback } from 'react';
import type { DataPoint, ChartType, SampleDataType } from '~/types/chart';
import { SAMPLE_DATA } from '~/types/chart';

interface DataInputFormProps {
  onDataSubmit: (data: DataPoint[], title: string, type: ChartType) => void;
}

const MIN_DATA_POINTS = 1;
const MAX_DATA_POINTS = 10;

export function DataInputForm({ onDataSubmit }: DataInputFormProps) {
  const [title, setTitle] = useState('');
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [dataPoints, setDataPoints] = useState<DataPoint[]>([
    { label: '', value: 0 }
  ]);

  const addDataPoint = useCallback(() => {
    if (dataPoints.length < MAX_DATA_POINTS) {
      setDataPoints(prev => [...prev, { label: '', value: 0 }]);
    }
  }, [dataPoints.length]);

  const removeDataPoint = useCallback((index: number) => {
    if (dataPoints.length > MIN_DATA_POINTS) {
      setDataPoints(prev => prev.filter((_, i) => i !== index));
    }
  }, [dataPoints.length]);

  const updateDataPoint = useCallback((
    index: number, 
    field: keyof Pick<DataPoint, 'label' | 'value'>, 
    value: string | number
  ) => {
    setDataPoints(prev => prev.map((point, i) => 
      i === index ? { ...point, [field]: value } : point
    ));
  }, []);

  const loadSampleData = useCallback((sampleType: SampleDataType['type']) => {
    const sample = SAMPLE_DATA.find(s => s.type === sampleType);
    if (sample) {
      setTitle(sample.title);
      setDataPoints(sample.data);
    }
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    const isValid = title.trim() && 
      dataPoints.every(point => point.label.trim() && !isNaN(point.value));
    
    if (isValid) {
      onDataSubmit(dataPoints, title.trim(), chartType);
    }
  }, [title, dataPoints, chartType, onDataSubmit]);

  const isFormValid = Boolean(title.trim()) && 
    dataPoints.every(point => Boolean(point.label.trim()) && !isNaN(point.value));

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-6">グラフデータ入力</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <TitleInput 
          value={title}
          onChange={setTitle}
        />

        <ChartTypeSelector 
          value={chartType}
          onChange={setChartType}
        />

        <DataPointsSection 
          dataPoints={dataPoints}
          onAdd={addDataPoint}
          onRemove={removeDataPoint}
          onUpdate={updateDataPoint}
          canAdd={dataPoints.length < MAX_DATA_POINTS}
          canRemove={dataPoints.length > MIN_DATA_POINTS}
        />

        <SampleDataSection onLoad={loadSampleData} />

        <SubmitButton 
          isValid={isFormValid}
          isLoading={false}
        />
      </form>
    </div>
  );
}

// サブコンポーネント
interface TitleInputProps {
  value: string;
  onChange: (value: string) => void;
}

function TitleInput({ value, onChange }: TitleInputProps) {
  return (
    <div>
      <label 
        htmlFor="chart-title" 
        className="block text-sm font-medium text-gray-700 mb-2"
      >
        グラフタイトル
      </label>
      <input
        id="chart-title"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="例: 売上推移"
        required
        maxLength={100}
      />
    </div>
  );
}

interface ChartTypeSelectorProps {
  value: ChartType;
  onChange: (value: ChartType) => void;
}

function ChartTypeSelector({ value, onChange }: ChartTypeSelectorProps) {
  return (
    <fieldset>
      <legend className="block text-sm font-medium text-gray-700 mb-2">
        グラフの種類
      </legend>
      <div className="flex space-x-4">
        <label className="flex items-center">
          <input
            type="radio"
            name="chartType"
            value="bar"
            checked={value === 'bar'}
            onChange={(e) => onChange(e.target.value as ChartType)}
            className="mr-2"
          />
          棒グラフ
        </label>
        <label className="flex items-center">
          <input
            type="radio"
            name="chartType"
            value="line"
            checked={value === 'line'}
            onChange={(e) => onChange(e.target.value as ChartType)}
            className="mr-2"
          />
          線グラフ
        </label>
      </div>
    </fieldset>
  );
}

interface DataPointsSectionProps {
  dataPoints: DataPoint[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, field: keyof Pick<DataPoint, 'label' | 'value'>, value: string | number) => void;
  canAdd: boolean;
  canRemove: boolean;
}

function DataPointsSection({ 
  dataPoints, 
  onAdd, 
  onRemove, 
  onUpdate,
  canAdd,
  canRemove
}: DataPointsSectionProps) {
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <label className="block text-sm font-medium text-gray-700">
          データポイント ({dataPoints.length}/{MAX_DATA_POINTS})
        </label>
        <button
          type="button"
          onClick={onAdd}
          disabled={!canAdd}
          className="px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="データポイントを追加"
        >
          追加
        </button>
      </div>
      
      <div className="space-y-2">
        {dataPoints.map((point, index) => (
          <DataPointRow
            key={index}
            index={index}
            point={point}
            onUpdate={onUpdate}
            onRemove={onRemove}
            canRemove={canRemove}
          />
        ))}
      </div>
    </div>
  );
}

interface DataPointRowProps {
  index: number;
  point: DataPoint;
  onUpdate: (index: number, field: keyof Pick<DataPoint, 'label' | 'value'>, value: string | number) => void;
  onRemove: (index: number) => void;
  canRemove: boolean;
}

function DataPointRow({ index, point, onUpdate, onRemove, canRemove }: DataPointRowProps) {
  return (
    <div className="flex space-x-2 items-center">
      <input
        type="text"
        value={point.label}
        onChange={(e) => onUpdate(index, 'label', e.target.value)}
        placeholder="ラベル"
        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        required
        maxLength={50}
        aria-label={`データポイント${index + 1}のラベル`}
      />
      <input
        type="number"
        value={point.value}
        onChange={(e) => onUpdate(index, 'value', Number(e.target.value))}
        placeholder="数値"
        className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        required
        min="0"
        max="999999"
        step="0.1"
        aria-label={`データポイント${index + 1}の値`}
      />
      {canRemove && (
        <button
          type="button"
          onClick={() => onRemove(index)}
          className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
          aria-label={`データポイント${index + 1}を削除`}
        >
          削除
        </button>
      )}
    </div>
  );
}

interface SampleDataSectionProps {
  onLoad: (type: SampleDataType['type']) => void;
}

function SampleDataSection({ onLoad }: SampleDataSectionProps) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-gray-700">サンプルデータを読み込み:</p>
      <div className="flex space-x-2 flex-wrap gap-2">
        {SAMPLE_DATA.map(sample => (
          <button
            key={sample.type}
            type="button"
            onClick={() => onLoad(sample.type)}
            className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 text-sm transition-colors"
          >
            {sample.title}
          </button>
        ))}
      </div>
    </div>
  );
}

interface SubmitButtonProps {
  isValid: boolean;
  isLoading: boolean;
}

function SubmitButton({ isValid, isLoading }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={!isValid || isLoading}
      className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      aria-label="グラフを生成する"
    >
      {isLoading ? 'グラフ生成中...' : 'グラフを生成'}
    </button>
  );
}