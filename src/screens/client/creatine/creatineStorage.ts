/**
 * The creatine reminder is a device-local preference (AsyncStorage), shared by the
 * Home sheet that asks and the Profile toggle that changes it.
 * Values: 'yes' | 'no'; absent = never asked, so Home shows the one-time setup question.
 */
export const CREATINE_ENABLED_KEY = '@ironlab_creatine_enabled';

/** Local date (YYYY-MM-DD) the athlete last confirmed taking it. */
export const CREATINE_DATE_KEY = '@ironlab_creatine_date';
