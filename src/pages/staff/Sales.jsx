import { useEffect, useState } from 'react';
import { TrendingUp, Users, CircleCheck, Target } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { PageHeader, StatCard, StatGrid, money } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Badge } from '@/components/kit/badge';

// Representative demo deals per stage (sample data).
const DEALS = {
  new: [{ co: 'Amano Malaysia', v: 48000, note: 'Colocation + partnership' }, { co: 'Nurul A. (retail)', v: 2400, note: 'Business hosting' }],
  qualified: [{ co: 'GUSSMANN Integrated', v: 18000, note: 'M365 + VPS' }, { co: 'Kedai Online Sdn', v: 9600, note: 'Cloud VPS 8GB' }],
  quoted: [{ co: 'Nexcode Sdn Bhd', v: 72000, note: 'Dedicated + DDoS' }, { co: 'Zeta Digital', v: 36000, note: 'Reseller plan' }],
  won: [{ co: 'Amano IT Support', v: 54000, note: 'Dedicated server' }],
};

export default function Sales() {
  const [p, setP] = useState(null);
  useEffect(() => { api.staff.sales().then(setP).catch(() => setP(null)); }, []);
  if (!p) return <Spinner />;
  const total = p.stages.reduce((s, x) => s + x.value, 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Sales pipeline" description="Open deals by stage" action="New deal" />
      <StatGrid>
        <StatCard tone="primary" icon={TrendingUp} label="Pipeline value" value={money(total, p.currency)} />
        <StatCard icon={Users} label="Open deals" value={p.stages.reduce((s, x) => s + x.count, 0)} />
        <StatCard icon={CircleCheck} label="Won this month" value={money(p.stages.find((s) => s.key === 'won')?.value, p.currency)} />
        <StatCard icon={Target} label="Win rate" value="31%" />
      </StatGrid>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {p.stages.map((st) => (
          <Card key={st.key} className="bg-muted/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">{st.label}<Badge variant="secondary">{st.count}</Badge></CardTitle>
              <CardDescription className="tabular-nums">{money(st.value, p.currency)}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {(DEALS[st.key] || []).map((d, i) => (
                <div key={i} className="rounded-xl border bg-card p-4 shadow-xs">
                  <p className="text-sm font-semibold">{d.co}</p>
                  <p className="text-xs text-muted-foreground">{d.note}</p>
                  <p className="mt-2 text-sm font-bold tabular-nums">{money(d.v, p.currency)}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

