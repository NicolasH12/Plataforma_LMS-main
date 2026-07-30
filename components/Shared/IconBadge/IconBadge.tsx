import { IconBadgeProps } from './IconBadge.types';

export function IconBadge(props: IconBadgeProps) {
  const { text, icon: Icon } = props;
  return (
    <div className="flex items-center gap-2 text-xs">
      <div className="w-6 h-6 flex items-center justify-center bg-green-700 rounded-full">
        <Icon className="w-4 h-4 text-white" />
      </div>
      <span className="text-green-800">{text}</span>
    </div>
  );
}
