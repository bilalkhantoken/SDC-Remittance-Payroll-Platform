interface SkeletonProps {
  className?: string;
  rounded?: string;
}

export function Skeleton({ className = '', rounded = 'rounded-md' }: SkeletonProps) {
  return <div className={`skeleton ${rounded} ${className}`} />;
}
