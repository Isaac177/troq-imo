type Section = { key: string; label: string };

type Props = { sections: Section[] };

export default function PropertyFormNav({ sections }: Props) {
  return (
    <nav aria-label="Form sections" className="sticky top-2 z-10 -mx-1 overflow-x-auto rounded-card bg-background/95 p-1 backdrop-blur sm:mx-0 sm:flex sm:flex-col sm:gap-1 sm:overflow-visible sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
      <ul className="flex w-max gap-1 sm:w-auto sm:flex-col">
        {sections.map((section) => (
          <li key={section.key}>
            <a href={`#section-${section.key}`} className="inline-flex h-8 items-center whitespace-nowrap rounded-md px-2 text-label text-muted-foreground transition-colors duration-200 ease-in-out hover:bg-muted hover:text-foreground">
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
