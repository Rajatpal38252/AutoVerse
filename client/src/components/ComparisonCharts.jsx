import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const COLORS = ['#2563EB', '#38BDF8', '#22C55E'];

export default function ComparisonCharts({ vehicles = [] }) {
  if (vehicles.length < 2) return null;

  const powerData = vehicles.map((v) => ({
    name: v.model,
    Horsepower: v.specifications?.horsepower || 0,
    Torque: v.specifications?.torqueNm || 0,
  }));

  const priceData = vehicles.map((v) => ({
    name: v.model,
    PriceLakh: Number(((v.price || 0) / 100000).toFixed(2)),
  }));

  const accelVehicles = vehicles.filter((v) => v.specifications?.accelerationSec > 0);
  const accelData = accelVehicles.map((v) => ({
    name: v.model,
    Seconds: v.specifications.accelerationSec,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      <div className="surface-card p-6">
        <h3 className="font-heading text-lg font-bold mb-1">Horsepower & Torque Comparison</h3>
        <p className="text-xs text-slate-500 dark:text-[#94A3B8] mb-4">
          Normalized units: Horsepower (bhp) vs Torque (Nm)
        </p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={powerData} margin={{ top: 10, right: 16, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#111827',
                  border: '1px solid #334155',
                  borderRadius: '12px',
                  color: '#F8FAFC',
                }}
              />
              <Legend />
              <Bar dataKey="Horsepower" name="Power (bhp)" fill={COLORS[0]} radius={[6, 6, 0, 0]} />
              <Bar dataKey="Torque" name="Torque (Nm)" fill={COLORS[1]} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="surface-card p-6">
        <h3 className="font-heading text-lg font-bold mb-1">Illustrative Pricing (INR Lakhs)</h3>
        <p className="text-xs text-slate-500 dark:text-[#94A3B8] mb-4">
          Estimated ex-showroom prices normalized to ₹ Lakh
        </p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priceData} margin={{ top: 10, right: 16, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <Tooltip
                formatter={(val) => [`₹${val} Lakh`, 'Est. Price']}
                contentStyle={{
                  backgroundColor: '#111827',
                  border: '1px solid #334155',
                  borderRadius: '12px',
                  color: '#F8FAFC',
                }}
              />
              <Bar dataKey="PriceLakh" name="Price (₹ Lakh)" fill={COLORS[2]} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {accelData.length >= 2 && (
        <div className="surface-card p-6 lg:col-span-2">
          <h3 className="font-heading text-lg font-bold mb-1">0–100 km/h Acceleration Time</h3>
          <p className="text-xs text-slate-500 dark:text-[#94A3B8] mb-4">
            Measured in seconds (lower value indicates quicker acceleration)
          </p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={accelData} layout="vertical" margin={{ top: 5, right: 24, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis type="number" unit=" s" tick={{ fontSize: 12, fill: '#94A3B8' }} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12, fill: '#94A3B8' }} />
                <Tooltip
                  formatter={(val) => [`${val} s`, '0–100 km/h']}
                  contentStyle={{
                    backgroundColor: '#111827',
                    border: '1px solid #334155',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Bar dataKey="Seconds" fill={COLORS[1]} radius={[0, 6, 6, 0]} barSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
