/* Long-form kit — icons and logos. Inlined by reel:build (marker INLINE:library/longform/kit/icons.js).
   The reference (references/longform-1) draws every line icon from the Lucide set (lucide.dev, ISC licence: free to use,
   keep this notice) and shows real company logos where a company or product is named. So do we:
     LFK.icon("briefcase")      a Lucide line icon (24 x 24, stroke = currentColor; size / stroke width come from the caller)
     LFK.icon("logo:openai")    a filled brand mark (white = currentColor, or its own colour: Claude orange)
   Older kit names still work (doc, up, down, home, cube, building, chart, pin, chat, db, loop, bolt, sparkle).
   Unknown names fall back to "sparkles" and are listed in LFK.missingIcons (the build warns). Add an icon here once, by its
   Lucide name, and every component can use it. Choose the icon the reference would: see brand/longform-edit-plan.md
   ("Icons"). Logos: OpenAI and Claude are the library/logos files (MIT, lobehub icons); Anthropic and Palantir are drawn
   here from their simple geometric marks. Logos name the company; they are never decoration. */
(function () {
  const K = (window.LFK = window.LFK || {});
  if (K.icon) return;
  const p = (d) => `<path d="${d}"/>`, c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const rect = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ""}/>`;
  const I = {
    "briefcase": p("M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16") + rect(2, 6, 20, 14, 2),
    "user": p("M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2") + c(12, 7, 4),
    "user-round": c(12, 8, 5) + p("M20 21a8 8 0 0 0-16 0"),
    "user-check": p("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2") + c(9, 7, 4) + p("m16 11 2 2 4-4"),
    "users": p("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2") + c(9, 7, 4) + p("M22 21v-2a4 4 0 0 0-3-3.87") + p("M16 3.13a4 4 0 0 1 0 7.75"),
    "calendar": p("M8 2v4") + p("M16 2v4") + rect(3, 4, 18, 18, 2) + p("M3 10h18"),
    "route": c(6, 19, 3) + p("M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15") + c(18, 5, 3),
    "rocket": p("M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z") + p("m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z") + p("M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0") + p("M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"),
    "code": p("m16 18 6-6-6-6") + p("m8 6-6 6 6 6"),
    "trending-up": p("M22 7 13.5 15.5 8.5 10.5 2 17") + p("M16 7h6v6"),
    "trending-down": p("M22 17 13.5 8.5 8.5 13.5 2 7") + p("M16 17h6v-6"),
    "x": p("M18 6 6 18") + p("m6 6 12 12"),
    "check": p("M20 6 9 17l-5-5"),
    "circle-check": c(12, 12, 10) + p("m9 12 2 2 4-4"),
    "target": c(12, 12, 10) + c(12, 12, 6) + c(12, 12, 2),
    "building-2": p("M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z") + p("M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2") + p("M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2") + p("M10 6h4") + p("M10 10h4") + p("M10 14h4") + p("M10 18h4"),
    "landmark": p("M3 22h18") + p("M6 18v-7") + p("M10 18v-7") + p("M14 18v-7") + p("M18 18v-7") + p("M12 2 20 7H4z"),
    "house": p("M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8") + p("M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"),
    "box": p("M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z") + p("m3.3 7 8.7 5 8.7-5") + p("M12 22V12"),
    "file-text": p("M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z") + p("M14 2v4a2 2 0 0 0 2 2h4") + p("M10 9H8") + p("M16 13H8") + p("M16 17H8"),
    "mic": p("M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z") + p("M19 10v2a7 7 0 0 1-14 0v-2") + p("M12 19v3"),
    "key": c(7.5, 15.5, 5.5) + p("m21 2-9.6 9.6") + p("m15.5 7.5 3 3L22 7l-3-3"),
    "lock": rect(3, 11, 18, 11, 2) + p("M7 11V7a5 5 0 0 1 10 0v4"),
    "layers": p("M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z") + p("m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65") + p("m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"),
    "settings": p("M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z") + c(12, 12, 3),
    "wrench": p("M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"),
    "hammer": p("m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9") + p("m18 15 4-4") + p("m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"),
    "mail": rect(2, 4, 20, 16, 2) + p("m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"),
    "clock": c(12, 12, 10) + p("M12 6v6l4 2"),
    "workflow": rect(3, 3, 8, 8, 2) + p("M7 11v4a2 2 0 0 0 2 2h4") + rect(13, 13, 8, 8, 2),
    "handshake": p("m11 17 2 2a1 1 0 1 0 3-3") + p("m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4") + p("m21 3 1 11h-2") + p("M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3") + p("M3 4h8"),
    "chart-bar": p("M3 3v16a2 2 0 0 0 2 2h16") + p("M7 16h8") + p("M7 11h12") + p("M7 6h3"),
    "chart-column": p("M3 3v16a2 2 0 0 0 2 2h16") + p("M18 17V9") + p("M13 17V5") + p("M8 17v-3"),
    "coins": c(8, 8, 6) + p("M18.09 10.37A6 6 0 1 1 10.34 18") + p("M7 6h1v4") + p("m16.71 13.88.7.71-2.82 2.82"),
    "search": c(11, 11, 8) + p("m21 21-4.3-4.3"),
    "star": p("M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"),
    "sparkles": p("M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z") + p("M20 3v4") + p("M22 5h-4") + p("M4 17v2") + p("M5 18H3"),
    "zap": p("M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"),
    "cpu": rect(4, 4, 16, 16, 2) + rect(9, 9, 6, 6, 1) + p("M15 2v2") + p("M15 20v2") + p("M2 15h2") + p("M2 9h2") + p("M20 15h2") + p("M20 9h2") + p("M9 2v2") + p("M9 20v2"),
    "link": p("M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71") + p("M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"),
    "message-square": p("M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"),
    "monitor": rect(2, 3, 20, 14, 2) + p("M8 21h8") + p("M12 17v4"),
    "map-pin": p("M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0") + c(12, 10, 3),
    "scale": p("m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z") + p("m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z") + p("M7 21h10") + p("M12 3v18") + p("M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"),
    "database": `<ellipse cx="12" cy="5" rx="9" ry="3"/>` + p("M3 5v14a9 3 0 0 0 18 0V5") + p("M3 12a9 3 0 0 0 18 0"),
    "trophy": p("M6 9H4.5a2.5 2.5 0 0 1 0-5H6") + p("M18 9h1.5a2.5 2.5 0 0 0 0-5H18") + p("M4 22h16") + p("M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22") + p("M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22") + p("M18 2H6v7a6 6 0 0 0 12 0V2Z"),
    "refresh-cw": p("M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8") + p("M21 3v5h-5") + p("M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16") + p("M8 16H3v5"),
    "cloud": p("M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"),
    "linkedin": p("M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z") + rect(2, 9, 4, 12) + c(4, 4, 2),
    "dollar-sign": p("M12 2v20") + p("M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"),
    "graduation-cap": p("M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z") + p("M22 10v6") + p("M6 12.5V16a6 3 0 0 0 12 0v-3.5"),
    "globe": c(12, 12, 10) + p("M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20") + p("M2 12h20"),
    "arrow-down": p("M12 5v14") + p("m19 12-7 7-7-7"),
    "flame": p("M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"),
    "message-circle": p("M7.9 20A9 9 0 1 0 4 16.1L2 22Z"),
    "braces": p("M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1") + p("M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"),
    "bot": p("M12 8V4H8") + rect(4, 8, 16, 12, 2) + p("M2 14h2") + p("M20 14h2") + p("M15 13v2") + p("M9 13v2"),
    "square-pen": p("M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7") + p("M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"),
    "chevron-down": p("m6 9 6 6 6-6"),
    "info": c(12, 12, 10) + p("M12 16v-4") + p("M12 8h.01"),
    "plus": p("M5 12h14") + p("M12 5v14"),
    "zoom-in": c(11, 11, 8) + p("m21 21-4.3-4.3") + p("M11 8v6") + p("M8 11h6"),
    "zoom-out": c(11, 11, 8) + p("m21 21-4.3-4.3") + p("M8 11h6"),
    "maximize": p("M8 3H5a2 2 0 0 0-2 2v3") + p("M21 8V5a2 2 0 0 0-2-2h-3") + p("M3 16v3a2 2 0 0 0 2 2h3") + p("M16 21h3a2 2 0 0 0 2-2v-3"),
    "play": p("M6 3 20 12 6 21z"),
    "terminal": p("m4 17 6-6-6-6") + p("M12 19h8"),
    "lightbulb":p("M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5") + p("M9 18h6") + p("M10 22h4"),
    // added 2026-11-29 (hany-studio-explainer): video-editing ideas
    "mouse-pointer-click": p("M14 4.1 12 6") + p("m5.1 8-2.9-.8") + p("m6 12-1.9 2") + p("M7.2 2.2 8 5.1") + p("M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z"),
    "film": rect(3, 3, 18, 18, 2) + p("M7 3v18") + p("M3 7.5h4") + p("M3 12h18") + p("M3 16.5h4") + p("M17 3v18") + p("M17 7.5h4") + p("M17 16.5h4"),
    "video": p("m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5") + rect(2, 6, 14, 12, 2),
    "image": rect(3, 3, 18, 18, 2) + c(9, 9, 2) + p("m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"),
    "music": p("M9 18V5l12-2v13") + c(6, 18, 3) + c(18, 16, 3),
    "volume-2": p("M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z") + p("M16 9a5 5 0 0 1 0 6") + p("M19.364 18.364a9 9 0 0 0 0-12.728"),
    "scissors": c(6, 6, 3) + p("M8.12 8.12 12 12") + p("M20 4 8.12 15.88") + c(6, 18, 3) + p("M14.8 14.8 20 20"),
    "eye": p("M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0") + c(12, 12, 3),
    "layout-dashboard": rect(3, 3, 7, 9, 1) + rect(14, 3, 7, 5, 1) + rect(14, 12, 7, 9, 1) + rect(3, 16, 7, 5, 1),
    "folder": p("M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"),
    "download": p("M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4") + p("m7 10 5 5 5-5") + p("M12 15V3"),
    "captions": rect(3, 5, 18, 14, 2) + p("M7 15h4M15 15h2M7 11h2M13 11h4"),
    "wand-sparkles": p("m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72") + p("m14 7 3 3") + p("M5 6v4") + p("M19 14v4") + p("M10 2v2") + p("M7 8H3") + p("M21 16h-4") + p("M11 3H9"),
    "type": p("M4 7V4h16v3") + p("M9 20h6") + p("M12 4v16"),
    "thumbs-up": p("M7 10v12") + p("M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"),
    "bell": p("M10.268 21a2 2 0 0 0 3.464 0") + p("M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"),
    "list-checks": p("m3 17 2 2 4-4") + p("m3 7 2 2 4-4") + p("M13 6h8") + p("M13 12h8") + p("M13 18h8"),
    "timer": p("M10 2h4") + p("M12 14l3-3") + c(12, 14, 8),
    "repeat": p("m17 2 4 4-4 4") + p("M3 11v-1a4 4 0 0 1 4-4h14") + p("m7 22-4-4 4-4") + p("M21 13v1a4 4 0 0 1-4 4H3"),
    "heart": p("M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"),
    "smile": c(12, 12, 10) + p("M8 14s1.5 2 4 2 4-2 4-2") + p("M9 9h.01") + p("M15 9h.01"),
    "smartphone": rect(5, 2, 14, 20, 2) + p("M12 18h.01"),
    "palette": p("M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z") + c(13.5, 6.5, 0.5) + c(17.5, 10.5, 0.5) + c(6.5, 12.5, 0.5) + c(8.5, 7.5, 0.5),
    "copy": rect(8, 8, 14, 14, 2) + p("M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"),
    "gauge": p("m12 14 4-4") + p("M3.34 19a10 10 0 1 1 17.32 0"),
  };
  // older kit names -> the Lucide icon the reference uses for the same idea
  const ALIAS = { doc: "file-text", up: "trending-up", down: "trending-down", home: "house", cube: "box", building: "building-2", chart: "chart-column",
    pin: "map-pin", chat: "message-square", db: "database", loop: "refresh-cw", bolt: "zap", sparkle: "sparkles", bank: "landmark", gear: "settings" };
  // filled brand marks (viewBox 24 x 24). currentColor = white on the dark tiles; Claude keeps its own orange.
  const L = {
    openai: { fill: "currentColor", d: "M21.55 10.004a5.416 5.416 0 00-.478-4.501c-1.217-2.09-3.662-3.166-6.05-2.66A5.59 5.59 0 0010.831 1C8.39.995 6.224 2.546 5.473 4.838A5.553 5.553 0 001.76 7.496a5.487 5.487 0 00.691 6.5 5.416 5.416 0 00.477 4.502c1.217 2.09 3.662 3.165 6.05 2.66A5.586 5.586 0 0013.168 23c2.443.006 4.61-1.546 5.361-3.84a5.553 5.553 0 003.715-2.66 5.488 5.488 0 00-.693-6.497v.001zm-8.381 11.558a4.199 4.199 0 01-2.675-.954c.034-.018.093-.05.132-.074l4.44-2.53a.71.71 0 00.364-.623v-6.176l1.877 1.069c.02.01.033.029.036.05v5.115c-.003 2.274-1.87 4.118-4.174 4.123zM4.192 17.78a4.059 4.059 0 01-.498-2.763c.032.02.09.055.131.078l4.44 2.53c.225.13.504.13.73 0l5.42-3.088v2.138a.068.068 0 01-.027.057L9.9 19.288c-1.999 1.136-4.552.46-5.707-1.51h-.001zM3.023 8.216A4.15 4.15 0 015.198 6.41l-.002.151v5.06a.711.711 0 00.364.624l5.42 3.087-1.876 1.07a.067.067 0 01-.063.005l-4.489-2.559c-1.995-1.14-2.679-3.658-1.53-5.63h.001zm15.417 3.54l-5.42-3.088L14.896 7.6a.067.067 0 01.063-.006l4.489 2.557c1.998 1.14 2.683 3.662 1.529 5.633a4.163 4.163 0 01-2.174 1.807V12.38a.71.71 0 00-.363-.623zm1.867-2.773a6.04 6.04 0 00-.132-.078l-4.44-2.53a.731.731 0 00-.729 0l-5.42 3.088V7.325a.068.068 0 01.027-.057L14.1 4.713c2-1.137 4.555-.46 5.707 1.513.487.833.664 1.809.499 2.757h.001zm-11.741 3.81l-1.877-1.068a.065.065 0 01-.036-.051V6.559c.001-2.277 1.873-4.122 4.181-4.12.976 0 1.92.338 2.671.954-.034.018-.092.05-.131.073l-4.44 2.53a.71.71 0 00-.365.623l-.003 6.173v.002zm1.02-2.168L12 9.25l2.414 1.375v2.75L12 14.75l-2.415-1.375v-2.75z", rule: "evenodd" },
    claude: { fill: "#D97757", d: "M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z" },
    anthropic: { fill: "currentColor", d: "M13.7 3.5h3.6L24 20.5h-3.7zM6.7 3.5h3.8l6.7 17h-3.7l-1.4-3.6H5.1l-1.4 3.6H0zm-.4 10.3h4.6L8.6 7.9z", rule: "evenodd" },
    palantir: { fill: "currentColor", d: "M12 1.6a7.4 7.4 0 110 14.8 7.4 7.4 0 010-14.8zm0 2.7a4.7 4.7 0 100 9.4 4.7 4.7 0 000-9.4zM3.9 17.1l8.1 3.7 8.1-3.7v2.5L12 23.3l-8.1-3.7z", rule: "evenodd" },
  };
  // real full-colour logos (2026-11-29, the user: "logos must have their original colours"): library/logos/brands/*.svg
  // (devicon MIT, lobehub MIT, Wikimedia Commons; sources in library/logos/README.md), copied by reel:build to
  // assets/logos/brands/. Shown as an <img> on a white plate, never re-coloured or outlined. Add a logo: drop its SVG there
  // and add its name here.
  const BRANDS = ["aftereffects", "anthropic", "antigravity", "chrome", "claude", "codex", "davinci", "elevenlabs", "ffmpeg", "figma", "git", "github", "html5", "javascript", "nodejs", "npm", "openai", "palantir", "playwright", "premierepro", "python", "react", "youtube"];
  const BRAND_ALIAS = { premiere: "premierepro", node: "nodejs", "after-effects": "aftereffects", chatgpt: "openai", whisper: "openai" };
  K.icons = I;
  K.logos = L;
  K.brands = BRANDS;
  K.iconNames = Object.keys(I).concat(Object.keys(ALIAS), Object.keys(L).map((n) => "logo:" + n), BRANDS.map((n) => "logo:" + n), Object.keys(BRAND_ALIAS).map((n) => "logo:" + n));
  K.missingIcons = [];
  // style: optional inline style for the <svg> (size / colour / stroke) when the CSS context does not set it
  K.icon = (n, style) => {
    const st = style ? ` style="${style}"` : "";
    if (n && n.startsWith("logo:")) {
      const b = BRAND_ALIAS[n.slice(5)] || n.slice(5);
      if (BRANDS.includes(b)) return `<img class="logo" alt="" src="assets/logos/brands/${b}.svg"${st} />`;
      const g = L[n.slice(5)];
      if (g) return `<svg viewBox="0 0 24 24" class="logo"${st}><path d="${g.d}" fill="${g.fill}" stroke="none"${g.rule ? ` fill-rule="${g.rule}"` : ""}/></svg>`;
    }
    const k = I[n] ? n : ALIAS[n];
    if (!k && n && !K.missingIcons.includes(n)) K.missingIcons.push(n);
    return `<svg viewBox="0 0 24 24"${st}>${I[k] || I.sparkles}</svg>`;
  };
  // logos that ARE an app tile already (a square with its own background): shown filling the whole rounded plate, never as a
  // small square on a white plate (the user, 2026-12-01: "a square logo inside a rounded shape")
  const TILE_LOGOS = ["aftereffects", "premierepro", "npm", "javascript", "codex"];
  K.isTileLogo = (n) => !!(n && n.startsWith("logo:") && TILE_LOGOS.includes(BRAND_ALIAS[n.slice(5)] || n.slice(5)));
  K.isLogo = (n) => !!(n && n.startsWith("logo:") && (L[n.slice(5)] || BRANDS.includes(BRAND_ALIAS[n.slice(5)] || n.slice(5))));
})();
