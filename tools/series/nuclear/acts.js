module.exports = {
  'a-fly-in-a-cathedral': { set: { 'np1-tug-r': 12 } },
  'run-a-reactor': { set: { 'np6-run-p': 66, 'np6-fuel-y': 40 }, click: [['fig-np6-run', 'Wait 2 min'], ['fig-np6-run', 'Wait 2 min'], ['fig-np6-run', 'Wait 2 min']] },
  'splitting-the-atom': { click: [['fig-np5-lot', 'Split 300'], ['fig-np5-lot', 'Split 300']], set: { 'np5-pile-R': 12, 'np5-pile-f': 70 } },
  'when-reactors-fail': { set: { 'np7-sign-a': 3 } },
  'the-fire-of-the-stars': { set: { 'np8-star-k': 5 } },
  'when-atoms-fall-apart': { set: { 'np2-dice-n': 10, 'np2-steps-k': 7 } }
};
