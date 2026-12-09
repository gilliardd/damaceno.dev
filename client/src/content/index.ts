import type { Lang } from "@shared/i18n";
import { pt, type Conteudo } from "./pt";
import { en } from "./en";
import { es } from "./es";

export const conteudo: Record<Lang, Conteudo> = { pt, en, es };
