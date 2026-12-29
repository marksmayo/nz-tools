import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'towing-weight',
  category: 'driving',
  title: 'Towing weight checker',
  summary: 'Check a loaded trailer, caravan or boat against your vehicle’s tow rating, gross weights and towball limit.',
  keywords: ['towing capacity nz', 'can my car tow a caravan nz', 'braked and unbraked towing limit', 'towball weight'],
  inputs: {
    trailer: { type: 'number', label: 'Trailer weight, loaded', default: 1400, min: 1, max: 3500, suffix: 'kg', help: 'Trailer plus everything in it. A public weighbridge is the best way to know.' },
    braked: { type: 'checkbox', label: 'The trailer has its own brakes', default: true },
    brakedMax: { type: 'number', label: 'Vehicle’s braked tow rating', default: 2000, min: 0, max: 5000, suffix: 'kg', help: 'From the owner’s manual and the towbar plate. Use the lower one.' },
    unbrakedMax: { type: 'number', label: 'Vehicle’s unbraked tow rating', default: 750, min: 0, max: 3500, suffix: 'kg' },
    empty: { type: 'number', label: 'Vehicle weight, empty', default: 1700, min: 500, max: 6000, suffix: 'kg' },
    load: { type: 'number', label: 'People and gear in the vehicle', default: 350, min: 0, max: 3000, suffix: 'kg' },
    gvm: { type: 'number', label: 'Vehicle’s maximum weight (GVM)', default: 2300, min: 500, max: 9000, suffix: 'kg' },
    gcm: { type: 'number', label: 'Maximum combined weight (GCM)', default: 4300, min: 1000, max: 15_000, suffix: 'kg' },
    ball: { type: 'number', label: 'Towball share', default: 10, min: 1, max: 25, suffix: '%', help: 'About 10% of trailer weight is a common target for stability.' },
    ballMax: { type: 'number', label: 'Towball limit', default: 200, min: 1, max: 500, suffix: 'kg' },
  },
  how: [
    'The loaded trailer is checked against the tow rating. The weight on the towball counts as part of the vehicle’s load, and the vehicle plus trailer must be within the combined limit.',
    'NZTA advises keeping an unbraked trailer to no more than three quarters of the vehicle’s empty weight. Trailers over 2,000 kg loaded must have brakes.',
  ],
  sources: ['nzta-towing'],
  run({ trailer, braked, brakedMax, unbrakedMax, empty, load, gvm, gcm, ball, ballMax }) {
    const onBall = (trailer * ball) / 100;
    const checks: [string, number, number][] = [
      [braked ? 'Braked tow rating' : 'Unbraked tow rating', trailer, braked ? brakedMax : unbrakedMax],
      ['Vehicle weight (GVM)', empty + load + onBall, gvm],
      ['Combined weight (GCM)', empty + load + trailer, gcm],
      ['Towball weight', onBall, ballMax],
    ];
    if (!braked) checks.push(['Three quarters of vehicle weight', trailer, empty * 0.75], ['Weight allowed without brakes', trailer, 2000]);
    const failed = checks.filter(([, actual, max]) => actual > max);
    const share = ball / 100;
    const spare = Math.min(
      braked ? brakedMax : Math.min(unbrakedMax, empty * 0.75, 2000),
      gcm - empty - load, (gvm - empty - load) / share, ballMax / share,
    ) - trailer;
    return {
      results: [
        { label: 'Within limits?', value: failed.length === 0 ? (ball < 5 ? 'Weights are fine, but too little is on the towball' : 'Yes, all checks pass') : `No: ${failed.map(([n]) => n.toLowerCase().replace('(gvm)', '(GVM)').replace('(gcm)', '(GCM)')).join(', ')}` },
        { label: 'Weight you could add to the trailer', value: `${num(Math.max(0, spare), 0)} kg` },
        { label: 'Weight on the towball', value: `${num(onBall, 0)} kg` },
        { label: 'Loaded vehicle', value: `${num(empty + load + onBall, 0)} kg` },
        { label: 'Vehicle and trailer', value: `${num(empty + load + trailer, 0)} kg` },
      ],
      tables: [{ caption: 'Each check', head: ['Check', 'Yours', 'Limit', 'Result'], rows: checks.map(([n, a, m]) => [n, `${num(a, 0)} kg`, `${num(m, 0)} kg`, a > m ? 'Over' : 'OK']) }],
      notes: [...(ball < 5 ? ['With under about 5% of its weight on the towball, a trailer is likely to sway at speed. Move some of the load forward.'] : []), 'The open road limit when towing is 90 km/h. You also need a safety chain, working lights, and a current WoF and rego on the trailer.', 'A guide only. Follow the vehicle, towbar and trailer plates, and the maker’s manual.'],
    };
  },
});
