export type LanguageKey = "en" | "fr";

export type LocalizedString = Record<LanguageKey, string>;

export type SortMode = "number" | "name" | "type" | "caught" | "shiny";

export const LANGUAGE_OPTIONS: Array<{ id: LanguageKey; label: string }> = [
  { id: "en", label: "English" },
  { id: "fr", label: "Français" },
];

type Translation = {
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  sidebarTitle: string;
  languageLabel: string;
  themeLabel: string;
  themeLight: string;
  themeDark: string;
  dexSectionTitle: string;
  dexSectionCaption: string;
  statsCaught: string;
  statsShiny: string;
  modeHeading: string;
  modeCaption: string;
  standardMode: string;
  shinyMode: string;
  resetDex: string;
  confirmReset: string;
  refreshDex: string;
  saveToolsTitle: string;
  toolsCaption: string;
  exportLabel: string;
  importLabel: string;
  searchPlaceholder: string;
  exportSuccess: string;
  exportError: string;
  importSuccess: string;
  importError: string;
  importInvalid: string;
  importVersionMismatch: string;
  saveCleared: string;
  hydratingTypes: string;
  sortLabel: string;
  sortOptions: Record<SortMode, string>;
  searchNoResults: string;
  loadingEntries: string;
  errorTitle: string;
  errorHelp: string;
  retry: string;
  caughtCopy: {
    caught: string;
    notCaught: string;
    tapToLog: string;
    shinyCaptured: string;
    tapToLogShiny: string;
  };
  shinyBadge: string;
  caughtBadge: string;
  modeToggleLabel: string;
};

export const TRANSLATIONS: Record<LanguageKey, Translation> = {
  en: {
    tagline: "PokéTrack · Trainer Toolkit",
    heroTitle: "Build Your Dream Pokédex",
    heroSubtitle: "Log every encounter across Legends: Arceus and future regions.",
    sidebarTitle: "Trainer Settings",
    languageLabel: "Language",
    themeLabel: "Theme",
    themeLight: "Daylight",
    themeDark: "Midnight",
    dexSectionTitle: "Choose Your Dex",
    dexSectionCaption: "Swap between supported adventures.",
    statsCaught: "Caught",
    statsShiny: "Shiny",
    modeHeading: "Capture Mode",
    modeCaption: "Toggle to log shiny sightings separately.",
    standardMode: "Standard",
    shinyMode: "Shiny",
    resetDex: "Reset",
    confirmReset: "Reset progress for",
    refreshDex: "Refresh data",
    saveToolsTitle: "Save Tools",
    toolsCaption: "Back up or restore your tracker data.",
    exportLabel: "Export Save",
    importLabel: "Import Save",
    searchPlaceholder: "Search Pokémon or #",
    exportSuccess: "Save exported successfully.",
    exportError: "Export failed. Please try again.",
    importSuccess: "Save imported successfully.",
    importError: "Import failed. Please try again.",
    importInvalid: "This file is not a PokéTrack export.",
    importVersionMismatch: "This save comes from a newer PokéTrack version.",
    saveCleared: "Progress cleared.",
    hydratingTypes: "Syncing Pokédex details...",
    sortLabel: "Sort by",
    sortOptions: {
      number: "Dex number",
      name: "Name",
      type: "Type",
      caught: "Caught status",
      shiny: "Shiny status",
    },
    searchNoResults: "No Pokémon match your filters.",
    loadingEntries: "Loading Pokédex entries...",
    errorTitle: "We couldn't load the Pokédex.",
    errorHelp: "PokéAPI might be busy. Please refresh.",
    retry: "Retry",
    caughtCopy: {
      caught: "Caught",
      notCaught: "Tap to log capture",
      tapToLog: "Tap to log capture",
      shinyCaptured: "Shiny caught",
      tapToLogShiny: "Tap to log shiny",
    },
    shinyBadge: "Shiny!",
    caughtBadge: "Caught!",
    modeToggleLabel: "Mode",
  },
  fr: {
    tagline: "PokéTrack · Kit du Dresseur",
    heroTitle: "Complète ton Pokédex de rêve",
    heroSubtitle: "Note chaque rencontre dans Légendes: Arceus et les jeux futurs.",
    sidebarTitle: "Réglages",
    languageLabel: "Langue",
    themeLabel: "Thème",
    themeLight: "Jour",
    themeDark: "Nuit",
    dexSectionTitle: "Choisis ton Pokédex",
    dexSectionCaption: "Change rapidement d'aventure.",
    statsCaught: "Capturés",
    statsShiny: "Chromatiques",
    modeHeading: "Mode de capture",
    modeCaption: "Active-le pour suivre les shinies à part.",
    standardMode: "Classique",
    shinyMode: "Shiny",
    resetDex: "Réinitialiser",
    confirmReset: "Réinitialiser la progression pour",
    refreshDex: "Actualiser les données",
    saveToolsTitle: "Outils de sauvegarde",
    toolsCaption: "Sauvegarde ou restaure tes données.",
    exportLabel: "Exporter",
    importLabel: "Importer",
    searchPlaceholder: "Rechercher un Pokémon ou #",
    exportSuccess: "Export réussi.",
    exportError: "Échec de l'export. Réessaie.",
    importSuccess: "Import réussi.",
    importError: "Échec de l'import. Réessaie.",
    importInvalid: "Ce fichier n'est pas une sauvegarde PokéTrack.",
    importVersionMismatch: "Cette sauvegarde vient d'une version plus récente.",
    saveCleared: "Progression effacée.",
    hydratingTypes: "Synchronisation des détails du Pokédex...",
    sortLabel: "Trier",
    sortOptions: {
      number: "Numéro",
      name: "Nom",
      type: "Type",
      caught: "Capture",
      shiny: "Shiny",
    },
    searchNoResults: "Aucun Pokémon ne correspond.",
    loadingEntries: "Chargement des entrées...",
    errorTitle: "Impossible de charger le Pokédex.",
    errorHelp: "PokéAPI est peut-être occupée. Rafraîchis la page.",
    retry: "Réessayer",
    caughtCopy: {
      caught: "Capturé",
      notCaught: "Appuie pour noter la capture",
      tapToLog: "Appuie pour noter la capture",
      shinyCaptured: "Shiny capturé",
      tapToLogShiny: "Appuie pour noter un shiny",
    },
    shinyBadge: "Shiny !",
    caughtBadge: "Capturé !",
    modeToggleLabel: "Mode",
  },
};

export const TYPE_LABELS: Record<LanguageKey, Record<string, string>> = {
  en: {
    normal: "Normal",
    fire: "Fire",
    water: "Water",
    grass: "Grass",
    electric: "Electric",
    ice: "Ice",
    fighting: "Fighting",
    poison: "Poison",
    ground: "Ground",
    flying: "Flying",
    psychic: "Psychic",
    bug: "Bug",
    rock: "Rock",
    ghost: "Ghost",
    dragon: "Dragon",
    dark: "Dark",
    steel: "Steel",
    fairy: "Fairy",
  },
  fr: {
    normal: "Normal",
    fire: "Feu",
    water: "Eau",
    grass: "Plante",
    electric: "Électrik",
    ice: "Glace",
    fighting: "Combat",
    poison: "Poison",
    ground: "Sol",
    flying: "Vol",
    psychic: "Psy",
    bug: "Insecte",
    rock: "Roche",
    ghost: "Spectre",
    dragon: "Dragon",
    dark: "Ténèbres",
    steel: "Acier",
    fairy: "Fée",
  },
};
