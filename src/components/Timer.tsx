import { Card, CardContent } from './ui/card';
import { Clock, Timer as TimerIcon } from 'lucide-react';

interface TimerProps {
  label: string;
  time: number;
  totalTime: number;
  isActive: boolean;
}

export function Timer({ label, time, totalTime, isActive }: TimerProps) {
  const percentage = totalTime > 0 ? (time / totalTime) * 100 : 0;
  
  const getColorClass = () => {
    if (!isActive) return 'text-muted-foreground';
    if (percentage > 50) return 'text-[#00c7ae]';
    if (percentage > 25) return 'text-[#ff8a00]';
    return 'text-destructive';
  };

  const getBgClass = () => {
    if (!isActive) return 'bg-secondary/30';
    if (percentage > 50) return 'bg-[#e5fff9]';
    if (percentage > 25) return 'bg-[#fff9e5]';
    return 'bg-[#fff0f0]';
  };

  const getBorderClass = () => {
    if (!isActive) return 'border-border/50';
    if (percentage > 50) return 'border-[#00c7ae]/40';
    if (percentage > 25) return 'border-[#ff8a00]/40';
    return 'border-destructive/40';
  };

  return (
    <Card className={`${getBgClass()} border ${getBorderClass()} transition-all shadow-sm`}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-lg ${isActive ? 'bg-card' : 'bg-transparent'}`}>
              <TimerIcon className={`w-4 h-4 ${getColorClass()}`} />
            </div>
            <span className="text-sm text-foreground/80">{label}</span>
          </div>
          {isActive && (
            <span className="text-xs text-muted-foreground">진행 중</span>
          )}
        </div>
        <div className={`text-4xl font-semibold ${getColorClass()} transition-colors tracking-tight`}>
          {time}<span className="text-2xl ml-1">초</span>
        </div>
        {isActive && (
          <div className="mt-4 h-2 bg-border/30 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ease-linear ${
                percentage > 50
                  ? 'bg-[#00c7ae]'
                  : percentage > 25
                  ? 'bg-[#ff8a00]'
                  : 'bg-destructive'
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
