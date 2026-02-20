import * as React from 'react';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/animate-ui/components/radix/alert-dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'default' | 'destructive';
}

type ConfirmResolve = (confirmed: boolean) => void;

let showConfirmDialog: (options: ConfirmOptions) => Promise<boolean>;

export function ConfirmDialogProvider() {
  const [open, setOpen] = React.useState(false);
  const [options, setOptions] = React.useState<ConfirmOptions>({
    title: '',
    description: '',
  });
  const resolveRef = React.useRef<ConfirmResolve | null>(null);

  React.useEffect(() => {
    showConfirmDialog = (opts: ConfirmOptions) => {
      return new Promise<boolean>((resolve) => {
        resolveRef.current = resolve;
        setOptions(opts);
        setOpen(true);
      });
    };

    // Expose to global scope so vanilla JS can use it
    (window as unknown as Record<string, unknown>).confirmAction = showConfirmDialog;

    // Sync dark theme to document element for portals
    const syncTheme = () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };
    
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { 
      attributes: true, 
      attributeFilter: ['data-theme'] 
    });

    return () => {
      delete (window as unknown as Record<string, unknown>).confirmAction;
      observer.disconnect();
    };
  }, []);

  const handleAction = () => {
    resolveRef.current?.(true);
    resolveRef.current = null;
    setOpen(false);
  };

  const handleCancel = () => {
    resolveRef.current?.(false);
    resolveRef.current = null;
    setOpen(false);
  };

  const isDestructive = options.variant === 'destructive';

  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => {
      if (!isOpen) handleCancel();
    }}>
      <AlertDialogTrigger asChild>
        <Button className="hidden" />
      </AlertDialogTrigger>
      <AlertDialogContent from="bottom">
        <AlertDialogHeader>
          <AlertDialogTitle>{options.title}</AlertDialogTitle>
          <AlertDialogDescription>
            {options.description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2.5 sm:gap-3">
          <AlertDialogCancel onClick={handleCancel} className="flex-1 sm:flex-initial sm:min-w-[90px]">
            {options.cancelLabel || 'Cancel'}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleAction}
            className={cn(
              'flex-1 sm:flex-initial sm:min-w-[110px]',
              isDestructive && 'bg-destructive text-destructive-foreground hover:bg-destructive/90 dark:bg-destructive dark:hover:bg-destructive/80'
            )}
          >
            {options.confirmLabel || 'Continue'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export { showConfirmDialog };
