import { Badge } from "@/components/ui/badge";

interface ProviderIndicatorProps {
  provider: string;
  status?: 'active' | 'switching' | 'error';
}

export default function ProviderIndicator({ provider, status = 'active' }: ProviderIndicatorProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'active':
        return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300';
      case 'switching':
        return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300';
      case 'error':
        return 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
    }
  };

  const getStatusDot = () => {
    switch (status) {
      case 'active':
        return 'bg-green-500';
      case 'switching':
        return 'bg-yellow-500 animate-pulse';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-slate-500';
    }
  };

  return (
    <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${getStatusColor()}`} data-testid="provider-indicator">
      <div className={`w-2 h-2 rounded-full ${getStatusDot()}`} />
      <span className="text-sm font-medium">{provider}</span>
    </div>
  );
}
