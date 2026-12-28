import { LogOut } from 'lucide-react';
import { useAuth } from '../../auth.jsx';
import { ROLE_LABEL } from '../../roles.js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/kit/card';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Separator } from '@/components/kit/separator';

export default function StaffProfile() {
  const { client, role, logout } = useAuth();
  const ini = `${client?.firstname?.[0] || ''}${client?.lastname?.[0] || ''}`.toUpperCase() || 'S';
  const rows = [['Role', ROLE_LABEL[role]], ['Email', client?.email], ['Phone', client?.phonenumber], ['Workspace', 'billing.shinjiru.com.my + 247LiveSupport']];

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <Card>
        <CardContent className="flex items-center gap-4">
          <Avatar className="size-14"><AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">{ini}</AvatarFallback></Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-lg font-semibold tracking-tight">{client?.firstname} {client?.lastname}</p>
            <p className="truncate text-sm text-muted-foreground">{client?.email}</p>
          </div>
          <Badge>{ROLE_LABEL[role]}</Badge>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Staff account</CardTitle></CardHeader>
        <CardContent className="grid gap-3">
          {rows.map(([k, v], i) => (
            <div key={k}>
              {i > 0 && <Separator className="mb-3" />}
              <div className="flex justify-between gap-4 text-sm"><span className="text-muted-foreground">{k}</span><span className="text-right font-medium">{v || '—'}</span></div>
            </div>
          ))}
        </CardContent>
      </Card>
      <Button variant="outline" onClick={logout}><LogOut /> Sign out</Button>
    </div>
  );
}

