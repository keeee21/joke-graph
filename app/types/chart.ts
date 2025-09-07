export interface DataPoint {
  label: string;
  value: number;
  displayHeight?: number;
}

export interface ChartSettings {
  yAxisMin: number;
  yAxisMax: number;
  aspectRatio: number;
  showGrid: boolean;
}

export type ChartType = 'bar' | 'line';

export interface SampleDataType {
  type: 'election' | 'sales' | 'approval';
  title: string;
  data: DataPoint[];
}

export const SAMPLE_DATA: SampleDataType[] = [
  {
    type: 'election',
    title: '選挙結果',
    data: [
      { label: '候補A', value: 45 },
      { label: '候補B', value: 48 },
      { label: '候補C', value: 7 }
    ]
  },
  {
    type: 'sales',
    title: '月次売上',
    data: [
      { label: '1月', value: 100 },
      { label: '2月', value: 95 },
      { label: '3月', value: 110 },
      { label: '4月', value: 120 },
      { label: '5月', value: 105 }
    ]
  },
  {
    type: 'approval',
    title: '支持率推移',
    data: [
      { label: '1Q', value: 65 },
      { label: '2Q', value: 58 },
      { label: '3Q', value: 52 },
      { label: '4Q', value: 49 }
    ]
  }
];