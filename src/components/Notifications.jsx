import { Bell, ReceiptText, LifeBuoy, Server, CircleCheck } from 'lucide-react';
import { Button } from '@/components/kit/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/kit/popover';
import { Separator } from '@/components/kit/separator';
import { useToast } from './toast.jsx';

const ITEMS = [
  { icon: ReceiptText, tone: 'bg-amber-100 text-amber-700', title: 'Invoice #20451 due soon', time: '2h', text: 'MYR 127.00 due in 3 days.' },
  { icon: LifeBuoy, tone: 'bg-muted text-foreground', title: 'Ticket awaiting reply', time: '18m', text: '#89122884, Microsoft 365 seat add-on.' },
  { icon: Server, tone: 'bg-red-100 text-red-700', title: 'Node degraded', time: '1h', text: 'Biz SH-v15 load above threshold.' },
  { icon: CircleCheck, tone: 'bg-emerald-100 text-emerald-700', title: 'Payment received', time: '3h', text: 'Amano Malaysia paid MYR 2,450.00.' },
];

export default function Notifications() {
  const { toast } = useToast();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell /><span className="absolute top-2 right-2 size-2 rounded-full bg-primary ring-2 ring-background" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-sm font-semibold">Notifications</span>
          <Button variant="link" size="sm" className="h-auto p-0" onClick={() => toast('All caught up', { type: 'success' })}>Mark all read</Button>
        </div>
        <Separator />
        <div className="grid">
          {ITEMS.map((n, i) => (
            <div key={i} className="flex gap-3 border-b px-4 py-3 last:border-b-0">
              <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${n.tone}`}><n.icon className="size-4" /></div>
              <div className="min-w-0">
                <p className="text-sm font-medium">{n.title} <span className="text-xs font-normal text-muted-foreground">· {n.time}</span></p>
                <p className="text-xs text-muted-foreground">{n.text}</p>
              </div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}


