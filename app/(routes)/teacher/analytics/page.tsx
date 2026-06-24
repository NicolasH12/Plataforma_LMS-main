import { SuscriptorsChart } from './components';

export default function AnalyticsPage() {
  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <SuscriptorsChart />

        <p>Total revenue</p>
      </div>
      <p>Tabla con todos los datos</p>
    </div>
  );
}
