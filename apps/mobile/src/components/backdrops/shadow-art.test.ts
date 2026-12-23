import { SHADOW_ART } from './shadow-art.generated';

type Node = {
  id: string;
  children?: Node[];
  clip?: string;
  tailLeft?: string;
  tailRight?: string;
};

const nodes: Node[] = [];
const walk = (node: Node) => {
  nodes.push(node);
  node.children?.forEach(walk);
};
Object.values(SHADOW_ART.rest.groups as unknown as Record<string, Node>).forEach(walk);

// ShadowCat gives each part only the pose values it needs, which relies on how the
// art is built. Art generated again must keep to it, or parts stop moving.
it('has both tail shapes on every outline that follows the tail', () => {
  const tail = nodes.filter((node) => node.tailLeft || node.tailRight);
  expect(tail.length).toBeGreaterThan(0);
  expect(tail.every((node) => node.tailLeft && node.tailRight)).toBe(true);
});

it.each(['head', 'near-ear', 'far-ear', 'near-eye', 'far-eye'])(
  'has a %s without a clip of its own, which would not be drawn',
  (id) => {
    const parts = nodes.filter((node) => node.id === id);
    expect(parts).toHaveLength(1);
    expect(parts[0].clip).toBeFalsy();
  },
);
