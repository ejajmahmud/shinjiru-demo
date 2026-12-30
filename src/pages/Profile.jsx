import DeviceSettings from '../components/DeviceSettings.jsx';
import { useEffect, useState } from 'react';
import { LogOut, Check } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useToast } from '../components/toast.jsx';
import { BalanceCard, SectionTitle, StatusBadge, money } from '../components/kit-extras.jsx';
import { Card, CardContent } from '@/components/kit/card';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';
import { Button } from '@/components/kit/button';
import { Input } from '@/components/kit/input';
import { Label } from '@/components/kit/label';
import { Separator } from '@/components/kit/separator';
import { Skeleton } from '@/components/kit/skeleton';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/kit/drawer';

const FIELDS = [['firstname', 'First name'], ['lastname', 'Last name'], ['companyname', 'Company'], ['phonenumber', 'Phone'], ['address1', 'Address'], ['city', 'City']];

export default function Profile() {
  const { logout } = useAuth();
  const [c, setC] = useState(null);
  const [edit, setEdit] = useState(null);
  const { toast } = useToast();

  useEffect(() => { api.me().then(setC).catch(() => setC(null)); }, []);
  if (!c) return <Skeleton className="h-64 rounded-2xl" />;

  const ini = `${c.firstname?.[0] || ''}${c.lastname?.[0] || ''}`.toUpperCase();
  const rows = [['Email', c.email], ['Phone', c.phonenumber], ['Company', c.companyname], ['Address', [c.address1, c.city, c.postcode].filter(Boolean).join(', ')], ['State / Country', [c.state, c.country].filter(Boolean).join(', ')]];
  function save() { setC((p) => ({ ...p, ...edit })); setEdit(null); toast('Profile updated', { type: 'success' }); }

  return (
    <>
      <Card><CardContent className="flex items-center gap-4">
        <Avatar className="size-14"><AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">{ini}</AvatarFallback></Avatar>
        <div className="min-w-0 flex-1"><p className="text-lg font-semibold tracking-tight">{c.firstname} {c.lastname}</p><p className="truncate text-sm text-muted-foreground">{c.companyname || c.email}</p></div>
        <StatusBadge>{c.status}</StatusBadge>
      </CardContent></Card>

      <BalanceCard alt label="Account credit" value={money(c.credit, c.currency)} />

      <SectionTitle action="Edit" onAction={() => setEdit(Object.fromEntries(FIELDS.map(([k]) => [k, c[k] || ''])))}>Account details</SectionTitle>
      <Card><CardContent className="grid gap-3">
        {rows.map(([k, v], i) => (
          <div key={k}>{i > 0 && <Separator className="mb-3" />}<div className="flex justify-between gap-4 text-sm"><span className="text-muted-foreground">{k}</span><span className="text-right font-medium">{v || '-'}</span></div></div>
        ))}
      </CardContent></Card>

      <DeviceSettings />
      <Button variant="outline" size="lg" onClick={logout}><LogOut /> Sign out</Button>

      <Drawer open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DrawerContent className="mx-auto max-w-[460px]">
          <DrawerHeader className="text-left"><DrawerTitle className="text-xl">Edit profile</DrawerTitle><DrawerDescription>Saved to your account at billing.shinjiru.com.my.</DrawerDescription></DrawerHeader>
          <div className="grid max-h-[50vh] grid-cols-2 gap-4 overflow-y-auto px-4">
            {edit && FIELDS.map(([k, label], i) => (
              <div key={k} className={`grid gap-2 ${i > 1 ? 'col-span-2' : ''}`}><Label htmlFor={k}>{label}</Label><Input id={k} value={edit[k]} onChange={(e) => setEdit((p) => ({ ...p, [k]: e.target.value }))} /></div>
            ))}
          </div>
          <DrawerFooter><Button size="lg" onClick={save}><Check /> Save changes</Button><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button></DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}

