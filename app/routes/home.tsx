import type { Route } from "./+types/home";
import { useState } from "react";
import { JokeChart } from "~/components/JokeChart";
import { DataInputForm } from "~/components/DataInputForm";
import type { DataPoint, ChartType } from "~/types/chart";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "ジョークグラフ - 印象操作ツール" },
    { name: "description", content: "視覚的な印象を操作できるジョークグラフアプリ" },
  ];
}

export default function Home() {
  const [chartData, setChartData] = useState<DataPoint[] | null>(null);
  const [chartTitle, setChartTitle] = useState<string>("");
  const [chartType, setChartType] = useState<ChartType>('bar');

  const handleDataSubmit = (data: DataPoint[], title: string, type: ChartType) => {
    setChartData(data);
    setChartTitle(title);
    setChartType(type);
  };

  const resetChart = () => {
    setChartData(null);
    setChartTitle("");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🎭 ジョークグラフ
          </h1>
          <p className="text-lg text-gray-600">
            実際の数値とは異なる視覚的印象を作り出せるグラフツール
          </p>
          <p className="text-sm text-red-600 mt-2">
            ⚠️ このツールは教育・デモンストレーション目的で作成されています
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <DataInputForm onDataSubmit={handleDataSubmit} />
            {chartData && (
              <div className="mt-4">
                <button
                  onClick={resetChart}
                  className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
                >
                  新しいグラフを作成
                </button>
              </div>
            )}
          </div>

          <div>
            {chartData ? (
              <div>
                <JokeChart 
                  data={chartData} 
                  title={chartTitle} 
                  type={chartType}
                />
                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h3 className="font-semibold text-yellow-800 mb-2">使い方:</h3>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• 実際の数値は変わらず、見た目だけを変更可能</li>
                    <li>• 印象操作の仕組みを理解するためのツールです</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="bg-white p-8 rounded-lg shadow-lg text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  グラフデータを入力してください
                </h3>
                <p className="text-gray-500">
                  左のフォームでデータを入力すると、ここにグラフが表示されます
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
