import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, money, initials } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Progress } from '@/components/kit/progress';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Check, X, Building2, ShoppingCart, Hourglass, Wallet } from 'lucide-react';

export default function Procurement() {
  const [d, setD] = useState(null);
  const { toast } = useToast();
  useEffect(() => { api.biz.procurement().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;
  const cur = d.currency;
  const decide = (id, status) => { setD((x) => ({ ...x, orders: x.orders.map((o) => (o.id === id ? { ...o, status } : o)) })); toast(`${id} ${status.toLowerCase()}`, { type: 'success' }); };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Procurement" description="Vendors and purchase orders" action="New purchase order" />
      <StatGrid>
        <StatCard tone="primary" icon={Wallet} label="Spend this year" value={money(d.vendors.reduce((t, v) => t + v.spendYtd, 0), cur)} />
        <StatCard icon={Building2} label="Vendors" value={d.vendors.length} />
        <StatCard icon={ShoppingCart} label="Open orders" value={d.orders.filter((o) => o.status !== 'Paid').length} />
        <StatCard icon={Hourglass} label="Awaiting approval" value={money(d.orders.filter((o) => o.status === 'Pending').reduce((t, o) => t + o.amount, 0), cur)} />
      </StatGrid>
      <Card>
        <CardHeader><CardTitle>Purchase orders</CardTitle></CardHeader>
        <CardContent><div className="overflow-hidden rounded-lg border"><Table>
          <TableHeader className="bg-muted"><TableRow><TableHead>Order</TableHead><TableHead>Item</TableHead><TableHead>Vendor</TableHead><TableHead>Requested by</TableHead><TableHead className="text-right">Amount</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>
            {d.orders.map((o) => (
              <TableRow key={o.id}><TableCell className="font-medium tabular-nums">{o.id}</TableCell><TableCell>{o.item}</TableCell><TableCell className="text-muted-foreground">{o.vendor}</TableCell><TableCell>{o.requested}</TableCell><TableCell className="text-right tabular-nums">{money(o.amount, cur)}</TableCell><TableCell><StatusBadge>{o.status}</StatusBadge></TableCell>
                <TableCell className="text-right">{o.status === 'Pending' && <div className="flex justify-end gap-2"><Button size="sm" onClick={() => decide(o.id, 'Approved')}><Check /> Approve</Button><Button size="sm" variant="outline" onClick={() => decide(o.id, 'Rejected')}><X /> Reject</Button></div>}</TableCell></TableRow>
            ))}
          </TableBody>
        </Table></div></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Vendors</CardTitle></CardHeader>
        <CardContent><div className="overflow-hidden rounded-lg border"><Table>
          <TableHeader className="bg-muted"><TableRow><TableHead>Vendor</TableHead><TableHead>Category</TableHead><TableHead>Contact</TableHead><TableHead>Standing</TableHead><TableHead className="text-right">Spend this year</TableHead></TableRow></TableHeader>
          <TableBody>{d.vendors.map((v) => (<TableRow key={v.name}><TableCell className="font-medium">{v.name}</TableCell><TableCell>{v.category}</TableCell><TableCell className="text-muted-foreground">{v.contact}</TableCell><TableCell><Badge variant={v.rating === 'Preferred' ? 'default' : 'secondary'}>{v.rating}</Badge></TableCell><TableCell className="text-right tabular-nums">{money(v.spendYtd, cur)}</TableCell></TableRow>))}</TableBody>
        </Table></div></CardContent>
      </Card>
    </div>
  );
}

