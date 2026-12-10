/* The five adoption stages, in order from left to right. Used by the U.S. school tracker,
   the international partner map, and the stage strips on the U.S. and International pages.
   Colours run from light (just starting) to dark (fully established). Keep both lists the same length.
   To rename a stage, change it here AND in the matching Microsoft Form choice, so the map still matches. */
window.YAP = window.YAP || {};
YAP.stageColors = ['#F2CD31', '#B7ACEB', '#6E5ACD', '#314D9E', '#1C2547'];
YAP.stages = {
  us: [
    { name: 'Exploring',    text: 'Learning about the YAP and talking with colleagues.' },
    { name: 'Planning',     text: 'Enrolled in Active Schools and planning which classes or grades will take part.' },
    { name: 'Piloting',     text: 'Trying the YAP with one class, grade or school.' },
    { name: 'Implementing', text: 'Using the YAP across the planned classes or schools and reviewing the reports.' },
    { name: 'Sustaining',   text: 'Using the YAP every year and using the results to guide programming.' }
  ],
  intl: [
    { name: 'Exploring',    text: 'Talking with the YAP team about bringing the YAP to the country.' },
    { name: 'Translating',  text: 'Translating and adapting the questions, reports and interface.' },
    { name: 'Piloting',     text: 'Testing the translated YAP in a small group of schools.' },
    { name: 'Implementing', text: 'Using the YAP in schools across a region or project.' },
    { name: 'Scaling',      text: 'Using the YAP widely, with a country page and national partners.' }
  ]
};
/* Old status names from the first version of data/partners.js still work. */
YAP.stageAliases = { 'Interested': 'Exploring', 'Translation': 'Translating', 'Pilot': 'Piloting', 'Live': 'Scaling' };
YAP.stageColor = function (list, name) {
  name = YAP.stageAliases[name] || name;
  for (var i = 0; i < list.length; i++) if (list[i].name === name) return YAP.stageColors[i];
  return YAP.stageColors[0];
};
