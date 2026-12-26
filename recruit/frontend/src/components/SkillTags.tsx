interface SkillTagsProps {
  skills: string[];
  variant?: 'default' | 'match' | 'miss';
  emptyText?: string;
}

export function SkillTags({ skills, variant = 'default', emptyText = 'None' }: SkillTagsProps) {
  if (!skills || skills.length === 0) {
    return <span className="font-mono-tech text-xs text-zinc-500">{emptyText}</span>;
  }

  const cls =
    variant === 'match'
      ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
      : variant === 'miss'
      ? 'border-rose-400/30 bg-rose-500/15 text-rose-200'
      : 'border-white/15 bg-white/5 text-zinc-300';

  return (
    <div className="flex flex-wrap gap-1.5">
      {skills.map((skill) => (
        <span
          key={skill}
          className={`rounded-lg border px-2.5 py-1 font-mono-tech text-[11px] font-medium backdrop-blur-sm ${cls}`}
        >
          {skill}
        </span>
      ))}
    </div>
  );
}
