interface SkillTagsProps {
  skills: string[];
  variant?: 'default' | 'match' | 'miss';
  emptyText?: string;
}

export function SkillTags({ skills, variant = 'default', emptyText = 'NONE' }: SkillTagsProps) {
  if (!skills || skills.length === 0) {
    return <span className="font-mono-tech text-xs text-neutral-500">{emptyText}</span>;
  }

  const cls =
    variant === 'match'
      ? 'bg-[#D4FF38] text-[#111111]'
      : variant === 'miss'
      ? 'bg-[#FFE4DF] text-[#B91C1C]'
      : 'bg-[#EDE8DC] text-[#111111]';

  return (
    <div className="flex flex-wrap gap-1.5">
      {skills.map((skill) => (
        <span
          key={skill}
          className={`border border-[#111111] px-2 py-0.5 font-mono-tech text-[11px] font-bold ${cls}`}
        >
          {variant === 'match' ? `+ ${skill}` : variant === 'miss' ? `! ${skill}` : skill}
        </span>
      ))}
    </div>
  );
}
