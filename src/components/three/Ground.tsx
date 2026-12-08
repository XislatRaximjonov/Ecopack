import { COLORS } from './types';
import { SCENE_X } from './world';
import { mediaChapters, site } from '@/config/site';

const real = mediaChapters(site.media);

export function Ground({ shadows }: { shadows: boolean }) {
  const mid = (SCENE_X.intro + SCENE_X.closing) / 2;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[mid, 0, 0]} receiveShadow={shadows}>
        <planeGeometry args={[300, 240]} />
        <meshStandardMaterial color={COLORS.ground} />
      </mesh>
      {/* outdoor road: intro and delivery */}
      {[
        { x: SCENE_X.intro - 9, w: 26, hidden: real.has('intro') },
        { x: SCENE_X.closing + 9, w: 30, hidden: real.has('closing') },
      ]
        .filter((r) => !r.hidden)
        .map(({ x, w }) => (
          <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0.01, 1.6]} receiveShadow={shadows}>
            <planeGeometry args={[w, 3.2]} />
            <meshStandardMaterial color={COLORS.road} />
          </mesh>
        ))}
    </group>
  );
}
