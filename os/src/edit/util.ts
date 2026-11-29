/** 0:12.40 style timecode (minutes:seconds.hundredths). */
export const tc = (t: number | null | undefined) => { if (t == null || isNaN(t)) return "—"; const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s.toFixed(2).padStart(5, "0")}`; };
