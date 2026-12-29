import { useEffect, useState } from 'react';
import { KeyRound, ShieldCheck, LogOut, Smartphone, ChevronRight } from 'lucide-react';
import { api } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { useToast } from '../../components/toast.jsx';
import DeviceSettings from '../../components/DeviceSettings.jsx';
import { Card, CardContent } from '@/components/kit/card';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';
import { Button } from '@/components/kit/button';
import { Input } from '@/components/kit/input';
import { Label } from '@/components/kit/label';
import { Skeleton } from '@/components/kit/skeleton';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/kit/drawer';

export default function MeProfile() {
  const { client, logout } = useAuth();
  const [me, setMe] = useState(null);
  const [sheet, setSheet] = useState('');
  const { toast } = useToast();
  useEffect(() => { api.hr.me().then(setMe).catch(() => setMe(null)); }, []);
  if (!me) return (<><Skeleton className="h-24 rounded-2xl" /><Skeleton className="h-48 rounded-2xl" /></>);
  const ini = `${client?.firstname?.[0] || ''}${client?.lastname?.[0] || ''}`.toUpperCase() || 'S';
  const rows = [[Smartphone, 'Use this phone instead', 'Move your clock-in link to this phone', () => toast('This phone is now linked to your account', { type: 'success' })], [KeyRound, 'Change password', 'Update your sign-in password', () => setSheet('password')], [ShieldCheck, 'Privacy notice', 'How your location and records are used', () => setSheet('privacy')]];

  return (
    <>
      <Card><CardContent className="flex items-center gap-4">
        <Avatar className="size-14"><AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">{ini}</AvatarFallback></Avatar>
        <div className="min-w-0"><p className="text-lg font-semibold tracking-tight">{client?.firstname} {client?.lastname}</p><p className="truncate text-sm text-muted-foreground">{me.workplace} · {me.hours}</p></div>
      </CardContent></Card>
      <Card className="gap-0 overflow-hidden py-0">
        {rows.map(([I, t, sub, fn]) => (
          <button key={t} onClick={fn} className="pressable flex w-full items-center gap-3 border-b px-4 py-3.5 text-left last:border-b-0 hover:bg-accent">
            <span className="flex size-10 items-center justify-center rounded-xl bg-muted"><I className="size-5" /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{t}</span><span className="block text-xs text-muted-foreground">{sub}</span></span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </button>
        ))}
      </Card>
      <DeviceSettings hours={me.hours} />
      <Button variant="outline" size="lg" onClick={logout}><LogOut /> Log out</Button>

      <Drawer open={sheet === 'password'} onOpenChange={(o) => !o && setSheet('')}>
        <DrawerContent className="mx-auto max-w-[460px]">
          <DrawerHeader className="text-left"><DrawerTitle className="text-xl">Change password</DrawerTitle><DrawerDescription>Demo only. Nothing is saved.</DrawerDescription></DrawerHeader>
          <div className="grid gap-4 px-4">
            <div className="grid gap-2"><Label htmlFor="np1">New password</Label><Input id="np1" type="password" autoComplete="new-password" /></div>
            <div className="grid gap-2"><Label htmlFor="np2">Confirm new password</Label><Input id="np2" type="password" autoComplete="new-password" /></div>
          </div>
          <DrawerFooter><Button size="lg" onClick={() => { setSheet(''); toast('Password change is disabled in the demo'); }}>Update password</Button><Button variant="outline" onClick={() => setSheet('')}>Cancel</Button></DrawerFooter>
        </DrawerContent>
      </Drawer>
      <Drawer open={sheet === 'privacy'} onOpenChange={(o) => !o && setSheet('')}>
        <DrawerContent className="mx-auto max-w-[460px]">
          <DrawerHeader className="text-left"><DrawerTitle className="text-xl">Privacy notice</DrawerTitle><DrawerDescription>What this app records and why.</DrawerDescription></DrawerHeader>
          <div className="grid gap-3 px-4 pb-2 text-sm text-muted-foreground">
            <p>Your location is read only at the moment you clock in or out, to record where you were working.</p>
            <p>Attendance and leave records are visible to you, your manager and HR.</p>
            <p>This demo keeps everything in your browser and sends nothing to a server.</p>
          </div>
          <DrawerFooter><Button variant="outline" onClick={() => setSheet('')}>Close</Button></DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}

