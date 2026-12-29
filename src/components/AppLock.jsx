// Installed app only: when app lock is on, the app opens behind a fingerprint,
// face or screen-lock check, and again after five minutes in the background.
import { useEffect, useState } from 'react';
import { Fingerprint } from 'lucide-react';
import { lockEnabled, unlock, onResumeAfter } from '../native.js';
import { getToken } from '../api.js';
import { Button } from '@/components/kit/button';

export default function AppLock({ children }) {
  const [locked, setLocked] = useState(() => lockEnabled() && !!getToken());
  const tryUnlock = async () => { if (await unlock()) setLocked(false); };
  useEffect(() => { if (locked) tryUnlock(); /* prompt as soon as the lock shows */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked]);
  useEffect(() => {
    let off = () => {};
    onResumeAfter(5 * 60 * 1000, () => { if (lockEnabled() && getToken()) setLocked(true); }).then((fn) => { off = fn; });
    return () => off();
  }, []);
  if (!locked) return children;
  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-6 bg-background p-8 text-center">
      <span className="wordmark" role="img" aria-label="Shinjiru" style={{ height: 30, width: 83 }} />
      <span className="grid size-20 place-content-center rounded-full bg-primary/10 text-primary"><Fingerprint className="size-10" /></span>
      <div><p className="text-xl font-semibold tracking-tight">App locked</p><p className="mt-1 text-sm text-muted-foreground">Use your fingerprint, face or screen lock to continue.</p></div>
      <Button size="lg" className="w-full max-w-xs" onClick={tryUnlock}>Unlock</Button>
    </div>
  );
}
