import { useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Grid } from "@react-three/drei";
import { Vector3, CatmullRomCurve3 } from "three";
import { build } from "./blocks";
import { colors, status } from "./status";

const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
function Batch({ type, list, pick }) {
  const ref = useRef();
  useLayoutEffect(() => {
    list.forEach(([m, c], i) => {
      ref.current.setMatrixAt(i, m);
      ref.current.setColorAt(i, c);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [list]);
  return (
    <instancedMesh
      ref={ref}
      args={[null, null, list.length]}
      castShadow
      receiveShadow
      onClick={(e) => {
        if (e.delta < 5 && list[e.instanceId]?.[2]) {
          e.stopPropagation();
          pick(list[e.instanceId][2]);
        }
      }}
    >
      {type === "post" ? (
        <cylinderGeometry args={[1, 1, 1, 8]} />
      ) : type === "leaf" ? (
        <icosahedronGeometry args={[1, 1]} />
      ) : (
        <boxGeometry />
      )}
      {type.endsWith("Light") ? (
        <meshBasicMaterial toneMapped={false} />
      ) : (
        <meshStandardMaterial roughness={0.72} metalness={0.16} />
      )}
    </instancedMesh>
  );
}
export function point(n) {
  return new Vector3(n.x, 4.8, n.z + 3.45);
}
export function position(g, id) {
  const n = g.nodes.find((n) => n.id === id);
  if (n) return point(n);
  const e = g.edges.find((e) => e.id === id);
  return e ? position(g, e.a).lerp(position(g, e.b), 0.5) : new Vector3();
}
// Project interactive DOM labels without creating additional React roots.
function Html({ position, children, zIndexRange }) {
  const anchor = useRef(),
    button = useMemo(() => document.createElement("button"), []);
  const { gl } = useThree();
  const projected = useMemo(() => new Vector3(), []);
  useLayoutEffect(() => {
    const host = gl.domElement.parentElement.parentElement;
    button.className = "tag";
    button.style.position = "absolute";
    button.style.left = button.style.top = "0";
    button.style.zIndex = zIndexRange[0];
    host.appendChild(button);
    return () => button.remove();
  }, [gl, button]);
  useLayoutEffect(() => {
    const { props } = children;
    button.onclick = (event) => {
      event.stopPropagation();
      props.onClick();
    };
    button.style.color = props.style?.color || "";
    button.replaceChildren();
    for (const c of props.children) {
      if (typeof c === "string") button.append(c);
      else if (c?.type === "i") {
        const dot = document.createElement("i");
        Object.assign(dot.style, c.props.style);
        button.append(dot);
      }
    }
  }, [children]);
  useFrame(({ camera, size }) => {
    anchor.current.getWorldPosition(projected).project(camera);
    const x = (projected.x + 1) * size.width * 0.5,
      y = (1 - projected.y) * size.height * 0.5;
    button.style.display =
      projected.z > 1 || size.width < 620 ? "none" : "flex";
    button.style.transform =
      "translate(" + x + "px," + y + "px) translate(-50%,-50%)";
  });
  return <group ref={anchor} position={position} />;
}
function Wire({ g, e, selected, pick, labels }) {
  const pulse = useRef();
  const color = colors[status(e, g)];
  const curve = useMemo(() => {
    const a = position(g, e.a),
      b = position(g, e.b);
    return new CatmullRomCurve3(
      [0, 0.25, 0.5, 0.75, 1].map((t) =>
        a
          .clone()
          .lerp(b, t)
          .add(
            new Vector3(
              0,
              t === 0.25 || t === 0.75 ? (a.x === b.x ? 2 : -0.52) : 0,
              0,
            ),
          ),
      ),
    );
  }, [e.id]);
  useFrame(({ clock }) => {
    if (pulse.current && motion) {
      let t = (clock.elapsedTime * 0.29) % 1;
      pulse.current.position.copy(curve.getPoint(e.p < 0 ? 1 - t : t));
    }
  });
  return (
    <group
      onClick={(v) => {
        if (v.delta < 5) {
          v.stopPropagation();
          pick(e.id);
        }
      }}
    >
      <mesh>
        <tubeGeometry args={[curve, 32, selected ? 0.18 : 0.095, 6]} />
        <meshBasicMaterial toneMapped={false} color={color} />
      </mesh>
      <mesh>
        <tubeGeometry args={[curve, 24, 0.4, 5]} />
        <meshBasicMaterial
          transparent
          opacity={selected ? 0.24 : 0.08}
          depthWrite={false}
          color={color}
        />
      </mesh>
      {e.live && Math.abs(e.p) > 0.0001 && motion && (
        <mesh ref={pulse}>
          <sphereGeometry args={[0.17, 8, 8]} />
          <meshBasicMaterial color="white" />
        </mesh>
      )}
      <group position={curve.getPoint(0.5)}>
        <mesh rotation={[0, 0, e.closed ? 0 : 0.8]}>
          <boxGeometry args={[0.94, 0.39, 0.5]} />
          <meshBasicMaterial toneMapped={false} color={color} />
        </mesh>
        {(selected ||
          (labels &&
            (e.id.startsWith("X") ||
              g.faults.includes(e.id) ||
              ["FA1", "FB1"].includes(e.id)))) && (
          <Html
            center
            zIndexRange={[5, 1]}
            position={[0, e.id === "FA1" ? 1 : 1.4, 0]}
          >
            <button
              className="tag"
              style={{ color }}
              onClick={() => pick(e.id)}
            >
              {e.id} · {e.closed ? "ON" : "OPEN"}
            </button>
          </Html>
        )}
      </group>
    </group>
  );
}
function Camera({ view, focus, preview }) {
  const control = useRef(),
    goal = useRef();
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const ratio = size.width / size.height;
    if (camera.isOrthographicCamera) {
      camera.zoom = Math.min(size.width / 80, size.height / 55);
      camera.updateProjectionMatrix();
    }
    const target = focus || new Vector3(0, 1.6, 0);
    const d = focus ? 26 : Math.max(80, 117 / ratio) * (preview ? 0.98 : 1);
    const vector = new Vector3(
      ...(view.name === "Axon"
        ? [1, 1, 1]
        : view.name === "Top"
          ? [0, 1, 0.001]
          : view.name === "Street"
            ? [0.26, 0.36, 1]
            : [0.43, 0.91, 1]),
    ).setLength(d);
    goal.current = [target.clone().add(vector), target];
    if (!motion || !control.current?.userData?.ready) {
      camera.position.copy(goal.current[0]);
      control.current.target.copy(target);
      control.current.update();
      control.current.userData = { ready: true };
    }
  }, [view, focus, size, preview, camera]);
  useFrame(() => {
    if (!goal.current) return;
    const [pos, target] = goal.current;
    camera.position.lerp(pos, 0.12);
    control.current.target.lerp(target, 0.12);
    if (camera.position.distanceTo(pos) < 0.05) goal.current = null;
  });
  return (
    <OrbitControls
      ref={control}
      makeDefault
      maxPolarAngle={1.47}
      minDistance={6}
      maxDistance={280}
      enableDamping
      onStart={() => (goal.current = null)}
    />
  );
}
export default function City({
  g,
  pick,
  selected,
  view,
  labels = true,
  quality = true,
  preview = false,
}) {
  const signature = g.nodes.map((n) => +n.live).join("");
  const batches = useMemo(() => build(g.nodes, g.edges), [signature]);
  const focus = useMemo(
    () => (view.name === "Focus" ? position(g, view.id) : null),
    [view],
  );
  return (
    <Canvas
      key={view.name === "Axon" ? "ortho" : "perspective"}
      orthographic={view.name === "Axon"}
      shadows={quality ? "percentage" : false}
      dpr={quality ? [1, 1.6] : 0.8}
      camera={{ fov: 39, near: 0.2, far: 600 }}
      gl={{ antialias: true }}
      onPointerMissed={() => pick(null)}
    >
      <Camera view={view} focus={focus} preview={preview} />
      <hemisphereLight args={["#e1f4ff", "#48689b", 1.65]} />
      <directionalLight
        position={[-24, 49, 24]}
        intensity={2.25}
        color="#fff4dd"
        castShadow={quality}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-39}
        shadow-camera-right={39}
        shadow-camera-top={39}
        shadow-camera-bottom={-39}
        shadow-camera-far={110}
        shadow-bias={-0.0005}
      />
      <Grid
        position={[0, -1.3, 0]}
        args={[300, 300]}
        sectionSize={10}
        cellSize={2}
        cellThickness={0.55}
        cellColor="#254662"
        sectionColor="#30516c"
        sectionThickness={0.85}
        fadeDistance={108}
      />
      {Object.entries(batches).map(([type, list]) => (
        <Batch key={type} {...{ type, list, pick }} />
      ))}
      {g.edges.map((e) => (
        <Wire
          key={e.id}
          {...{ g, e, pick, labels }}
          selected={selected === e.id}
        />
      ))}
      {g.nodes.map((n) => (
        <group key={n.id} position={point(n)}>
          <mesh
            onClick={(e) => {
              e.stopPropagation();
              pick(n.id);
            }}
          >
            <sphereGeometry args={[0.29, 12, 10]} />
            <meshBasicMaterial color={colors[status(n, g)]} />
          </mesh>
          {labels && ["G", "A2", "A5", "B3", "B6"].includes(n.id) && (
            <Html
              center
              position={[0, n.id === "A2" ? 6 : 2.7, 0]}
              zIndexRange={[6, 2]}
            >
              <button className="tag" onClick={() => pick(n.id)}>
                <i style={{ background: colors[status(n, g)] }} />
                {n.name}
              </button>
            </Html>
          )}
          {selected === n.id && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4.55, -3.45]}>
              <ringGeometry args={[4.1, 4.35, 48]} />
              <meshBasicMaterial color="#41dcff" />
            </mesh>
          )}
        </group>
      ))}
    </Canvas>
  );
}
