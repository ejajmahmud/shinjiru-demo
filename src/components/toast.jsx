// Toasts via the kit's Sonner component. `useToast().toast(msg, { type, title })`
// keeps the call shape the screens already use.
import { toast as sonner } from 'sonner';
import { Toaster } from '@/components/kit/sonner';

function toast(message, opts = {}) {
  const fn = opts.type === 'success' ? sonner.success : opts.type === 'error' ? sonner.error : sonner;
  return opts.title ? fn(opts.title, { description: message }) : fn(message);
}

export const useToast = () => ({ toast });

export function ToastProvider({ children }) {
  return (<>{children}<Toaster position="bottom-right" richColors closeButton /></>);
}


