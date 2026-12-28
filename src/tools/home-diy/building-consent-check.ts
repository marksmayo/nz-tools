import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'building-consent-check',
  category: 'home-diy',
  title: 'Sleepout, shed and granny flat consent checker',
  summary: 'Check whether a shed, sleepout, garage or granny flat is likely to need a building consent, by size, use and distance to the boundary.',
  keywords: ['do i need consent for a shed nz', 'sleepout building consent', 'granny flat 70m2 no consent', 'shed distance from boundary nz', '30m2 sleepout rules'],
  inputs: {
    area: { type: 'number', label: 'Floor area', default: 20, min: 1, max: 500, suffix: 'm²' },
    distance: { type: 'number', label: 'Distance to the nearest boundary or building', default: 1.5, min: 0, max: 1000, suffix: 'm' },
    use: { type: 'select', label: 'What it is for', options: { shed: 'Shed, garage, studio or sleepout, no kitchen or bathroom', home: 'Stand-alone home (granny flat) with kitchen and bathroom' }, default: 'shed' },
    height: { type: 'select', label: 'Is it single-storey and within MBIE’s height limits?', options: { yes: 'Yes, I have checked', no: 'No', unsure: 'Not sure' }, default: 'yes', help: 'The guidance at building.govt.nz sets the highest roof and floor level.' },
    build: { type: 'select', label: 'How it will be built', options: { kit: 'Kitset or prefabricated by a manufacturer', lbp: 'Built or supervised by a licensed building practitioner', light: 'DIY with lightweight materials', none: 'Something else' }, default: 'lbp' },
  },
  how: [
    'Buildings with no kitchen or bathroom: up to 10 m² can go right up to a boundary, and over 10 and up to 30 m² must be at least 1 m from any boundary or other building. These distances apply from 23 October 2025. The larger size must also be lightweight, supervised by a licensed building practitioner, or a kitset or prefabricated building.',
    'Granny flats: since 15 January 2026 a new, single-storey, stand-alone home of up to 70 m² can be built without a consent if it is at least 2 m from boundaries and other homes, licensed building professionals do the work, and all of MBIE’s other conditions are met.',
    'This page covers the main tests only. The full conditions are in Schedule 1 and 1A of the Building Act and MBIE’s guidance.',
  ],
  sources: ['building'],
  run({ area, distance, use, height, build }) {
    const home = use === 'home';
    const [maxArea, minDistance] = home ? [70, 2] : [30, area <= 10 ? 0 : 1];
    const reasons = [
      height !== 'yes' && 'It must be single-storey and within the height limits. Confirm this first.',
      area > maxArea && `It is over ${maxArea} m².`,
      distance < minDistance && `It must be at least ${minDistance} m from a boundary or other building.`,
      home && build !== 'lbp' && 'A granny flat must be built or supervised by licensed building professionals.',
      !home && area > 10 && build === 'none' && 'Over 10 m² it must be lightweight, supervised by a licensed building practitioner, or a kitset or prefabricated building.',
    ].filter((r) => r !== false);
    return {
      results: [
        { label: 'Building consent', value: reasons.length > 0 ? 'Likely needed as described' : 'Likely not needed, confirm the full conditions' },
        { label: 'Rule used', value: home ? 'Granny flat, up to 70 m²' : area <= 10 ? 'Small building, up to 10 m²' : 'Detached building, over 10 and up to 30 m²' },
        { label: 'Closest it can be', value: minDistance === 0 ? 'Up to the boundary' : `${minDistance} m` },
        { label: 'Room before the size limit', value: `${num(Math.max(0, maxArea - area))} m²` },
        { label: 'Conditions not met', value: num(reasons.length) },
      ],
      notes: [
        ...reasons,
        home ? 'Before you start a granny flat you must apply to the council for a project information memorandum, and you must send in the finished paperwork within 20 working days of completion.' : 'A sleepout must be used together with an existing home that has the kitchen and bathroom. Plumbing, drainage and electrical work have their own rules.',
        'All work must still meet the Building Code, and the district plan can limit height, site coverage and distance from boundaries even when no building consent is needed. Ask your council before you spend money.',
        'Tell your insurer and your bank about any new building. This is general information, not legal advice.',
      ],
    };
  },
});
