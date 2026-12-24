import { OWN_DECKS } from "@/lib/ownSlides";

/** The one set of handwritten notes per module that opens without a plan: the first in reading order. */
export const freeNote = (module: string) => [...OWN_DECKS].filter((d) => d.module === module).sort((a, b) => a.sort - b.sort)[0]?.id ?? null;
export const isFreeNote = (id: string) => OWN_DECKS.some((d) => d.id === id && freeNote(d.module) === id);
