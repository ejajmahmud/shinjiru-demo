// Settings that only exist in the installed app: app lock and shift reminders.
import { useEffect, useState } from 'react';
import { Fingerprint, BellRing } from 'lucide-react';
import { isNative, biometryAvailable, lockEnabled, setLock, remindersEnabled, setReminders } from '../native.js';
import { useToast } from './toast.jsx';
import { Card } from '@/components/kit/card';

function Row({ icon: I, title, sub, on, disabled, onChange }) {
  return (
    <div className="flex items-center gap-3 border-b px-4 py-3.5 last:border-b-0">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted"><I className="size-5" /></span>
      <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{title}</span><span className="block text-xs text-muted-foreground">{sub}</span></span>
      <button type="button" role="switch" aria-checked={on} aria-label={title} disabled={disabled} onClick={() => onChange(!on)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${on ? 'bg-primary' : 'bg-muted-foreground/30'}`}>
        <span className={`absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  );
}

export default function DeviceSettings({ hours }) {
  const { toast } = useToast();
  const [bio, setBio] = useState(false);
  const [lock, setL] = useState(lockEnabled());
  const [remind, setR] = useState(remindersEnabled());
  useEffect(() => { biometryAvailable().then(setBio); }, []);
  if (!isNative) return null;
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <Row icon={Fingerprint} title="App lock" sub={bio ? 'Ask for fingerprint, face or screen lock when the app opens' : 'Uses your screen lock. Add a fingerprint in Settings for faster unlock'} on={lock}
        onChange={async (v) => { if (await setLock(v)) { setL(v); toast(v ? 'App lock is on' : 'App lock is off', { type: 'success' }); } else toast('Not confirmed, so nothing changed.', { type: 'error', title: 'App lock' }); }} />
      {hours && <Row icon={BellRing} title="Shift reminders" sub={`Monday to Friday: 10 minutes before ${hours.split(/[–-]/)[0]}, and at ${hours.split(/[–-]/)[1]}`} on={remind}
        onChange={async (v) => { if (await setReminders(v, hours)) { setR(v); toast(v ? 'Shift reminders are on' : 'Shift reminders are off', { type: 'success' }); } else toast('Allow notifications for Shinjiru in Settings first.', { type: 'error', title: 'Reminders' }); }} />}
    </Card>
  );
}
