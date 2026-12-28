import { fixed, num } from '../../lib/format';
import { up } from '../../lib/home-diy';
import { defineTool } from '../../lib/types';

export default defineTool({
  slug: 'retaining-wall',
  category: 'home-diy',
  title: 'Retaining wall calculator and consent check',
  summary: 'Count posts, boards and drainage metal for a timber retaining wall, and check its height against the building consent exemptions.',
  keywords: ['retaining wall calculator nz', 'retaining wall building consent 1.5m', 'retaining wall cost and posts', 'retaining wall materials'],
  inputs: {
    length: { type: 'number', label: 'Wall length', default: 10, min: 0.5, max: 500, suffix: 'm' },
    height: { type: 'number', label: 'Depth of ground held up', default: 1.2, min: 0.2, max: 6, suffix: 'm' },
    spacing: { type: 'number', label: 'Post spacing', default: 1.2, min: 0.5, max: 3, suffix: 'm', help: 'Estimate. An engineer or the timber supplier sets this.' },
    embed: { type: 'number', label: 'Post depth in the ground compared with wall height', default: 100, min: 50, max: 300, suffix: '%', help: 'Estimate. Soft or sloping ground needs more.' },
    board: { type: 'number', label: 'Board height', default: 200, min: 50, max: 500, suffix: 'mm' },
    hole: { type: 'number', label: 'Post hole diameter', default: 400, min: 150, max: 1200, suffix: 'mm' },
    load: { type: 'checkbox', label: 'Extra load near the top', default: false, help: 'Such as a driveway, building, fence, pool or ground that keeps sloping up.' },
    rural: { type: 'checkbox', label: 'In a rural zone, designed or reviewed by a chartered engineer', default: false },
    distance: { type: 'number', label: 'Distance to the nearest boundary or building', default: 5, min: 0, max: 1000, suffix: 'm' },
  },
  how: [
    'Posts are the length divided by the spacing, rounded up, plus one. Each is the wall height plus the depth in the ground. Drainage metal is a 300 mm strip behind the wall.',
    'A wall holding up to 1.5 m of ground with no extra load generally needs no building consent. In a rural zone, up to 3 m is exempt when a chartered professional engineer designs or reviews it and it is at least its own height from any boundary or building.',
  ],
  sources: ['building'],
  run({ length, height, spacing, embed, board, hole, load, rural, distance }) {
    const posts = up(length / spacing) + 1;
    const deep = (height * embed) / 100;
    const small = height <= 1.5 && !load;
    const farm = rural && height <= 3 && distance >= height;
    return {
      results: [
        { label: 'Building consent', value: small || farm ? 'Usually not needed' : 'Needed: talk to your council' },
        { label: 'Posts', value: `${num(posts)} at ${fixed(height + deep, 1)} m` },
        { label: 'Boards', value: `${fixed(up((height * 1000) / board) * length, 1)} m` },
        { label: 'Concrete', value: `${fixed(posts * deep * Math.PI * (hole / 2000) ** 2)} m³` },
        { label: 'Drainage metal', value: `${fixed(length * height * 0.3)} m³` },
      ],
      notes: ['This is a materials estimate, not a design. Retaining walls fail through poor drainage and shallow posts, and a failure can kill. Get an engineer for anything over about 1 m, on a slope, in soft ground or near a building.', 'Exempt walls must still meet the Building Code, and district plan rules on earthworks, height and boundaries still apply.', 'Walls stepped close together can count as one higher wall. Concrete is worked out for the full hole.'],
    };
  },
});
