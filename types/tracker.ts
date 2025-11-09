export type TrackerEntryState = {
  caught: boolean;
  shiny: boolean;
};

export type TrackerState = Record<string, Record<number, TrackerEntryState>>;

export const TRACKER_STORAGE_KEY = "poketrack-data-v1";
export const TRACKER_FILE_SIGNATURE = "poketrack-save";
export const TRACKER_SCHEMA_VERSION = 1;

export type TrackerFilePayload = {
  signature: typeof TRACKER_FILE_SIGNATURE;
  version: typeof TRACKER_SCHEMA_VERSION;
  data: TrackerState;
};

export const createEmptyTrackerEntry = (): TrackerEntryState => ({
  caught: false,
  shiny: false,
});
