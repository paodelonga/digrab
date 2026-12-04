// The names this project used before 3.0.0, when it was called FF Grabber.
// Nothing reads or writes them any more (there is no migration). They live only here, so that
// tests/legacy-names.spec.mjs can prove the script ignores them and scripts/check.mjs can
// refuse them in every other file.

export const LEGACY_NAMES = Object.freeze({
  historyStorageKey: 'ffgrab:history',
  listHashKey: 'ffgrab=',
  demoHash: '#ffgrab-demo',
  runMessageType: 'ffgrab:run',
});

/** Matches any old name: the project name in every spelling, and the old globals. */
export const LEGACY_NAME_PATTERN = /\bff[-_ ]?grab|__ff/i;
