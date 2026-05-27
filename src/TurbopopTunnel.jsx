import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function TurbopopTunnel({
  audioContext,
  analyser,
}) {
  const mountRef = useRef(null);

  useEffect(() => {
    const scene = new THREE.Scene();

    scene.background = new THREE.Color(0x02030a);

    scene.fog = new THREE.FogExp2(
      0x02030a,
      0.075
    );

    const camera =
      new THREE.PerspectiveCamera(
        82,
        window.innerWidth /
          window.innerHeight,
        0.1,
        140
      );

    camera.position.z = 4;

    const renderer =
      new THREE.WebGLRenderer({
        antialias: true,
      });

    renderer.setSize(
      window.innerWidth,
      window.innerHeight
    );

    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        2
      )
    );

    mountRef.current.appendChild(
      renderer.domElement
    );

    let frequencyData = null;

    if (analyser) {
      frequencyData =
        new Uint8Array(
          analyser.frequencyBinCount
        );
    }

    const getBandEnergy = (
      from,
      to
    ) => {
      if (
        !analyser ||
        !frequencyData ||
        !audioContext
      )
        return 0;

      analyser.getByteFrequencyData(
        frequencyData
      );

      const nyquist =
        audioContext.sampleRate / 2;

      const start = Math.floor(
        (from / nyquist) *
          frequencyData.length
      );

      const end = Math.floor(
        (to / nyquist) *
          frequencyData.length
      );

      let sum = 0;
      let count = 0;

      for (
        let i = start;
        i <= end;
        i++
      ) {
        sum +=
          frequencyData[i] || 0;

        count++;
      }

      return count > 0
        ? sum / count / 255
        : 0;
    };

    const group = new THREE.Group();

    scene.add(group);

    const cyan =
      new THREE.Color(0x00d9ff);

    const magenta =
      new THREE.Color(0xff00c8);

    const amber =
      new THREE.Color(0xff5a00);

    const rings = [];

    const ringCount = 48;

    for (
      let i = 0;
      i < ringCount;
      i++
    ) {
      const shape =
        new THREE.Shape();

      const radius = 2.25;

      const sides = 6;

      for (
        let s = 0;
        s <= sides;
        s++
      ) {
        const angle =
          (s / sides) *
            Math.PI *
            2 +
          Math.PI / 6;

        const x =
          Math.cos(angle) *
          radius;

        const y =
          Math.sin(angle) *
          radius;

        if (s === 0)
          shape.moveTo(x, y);
        else
          shape.lineTo(x, y);
      }

      const points =
        shape.getPoints();

      const geometry =
        new THREE.BufferGeometry().setFromPoints(
          points
        );

      const material =
        new THREE.LineBasicMaterial(
          {
            color:
              i % 2 === 0
                ? cyan
                : magenta,

            transparent: true,

            opacity: 0.9,
          }
        );

      const ring =
        new THREE.LineLoop(
          geometry,
          material
        );

      ring.position.z =
        -i * 2.0;

      ring.rotation.z =
        i * 0.12;

      rings.push(ring);

      group.add(ring);
    }

    const stars = [];

    const starGeometry =
      new THREE.SphereGeometry(
        0.018,
        8,
        8
      );

    for (
      let i = 0;
      i < 260;
      i++
    ) {
      const mat =
        new THREE.MeshBasicMaterial(
          {
            color:
              i % 2 === 0
                ? cyan
                : magenta,

            transparent: true,

            opacity: 0.35,
          }
        );

      const star =
        new THREE.Mesh(
          starGeometry,
          mat
        );

      star.position.set(
        (Math.random() - 0.5) *
          8.5,

        (Math.random() - 0.5) *
          5.2,

        -Math.random() * 95
      );

      stars.push(star);

      group.add(star);
    }

    let animationId;

    const animate = () => {
      animationId =
        requestAnimationFrame(
          animate
        );

      const t =
        performance.now() * 0.001;

      let bass =
        getBandEnergy(20, 160);

      let mid =
        getBandEnergy(
          300,
          2500
        );

      let treble =
        getBandEnergy(
          5000,
          12000
        );

      if (!analyser) {
        bass =
          0.28 +
          Math.sin(t * 2.2) *
            0.12;

        mid =
          0.22 +
          Math.sin(t * 1.4) *
            0.09;

        treble =
          0.16 +
          Math.sin(t * 5.0) *
            0.08;
      }

      const energy =
        bass * 0.5 +
        mid * 0.32 +
        treble * 0.18;

      const kick =
        Math.pow(bass, 2.4);

      group.rotation.z =
        Math.sin(t * 0.14) *
          0.045 +
        mid * 0.1;

      rings.forEach(
        (ring, i) => {
          ring.position.z +=
            0.01 +
            bass * 0.045 +
            energy * 0.012;

          if (
            ring.position.z > 6
          ) {
            ring.position.z =
              -ringCount * 2.0;
          }

          const depthFade =
            1 -
            Math.min(
              Math.abs(
                ring.position.z
              ) / 90,
              1
            );

          ring.material.opacity =
            0.1 +
            depthFade *
              (0.42 +
                kick * 1.4);

          ring.rotation.z +=
            0.0006 +
            kick * 0.004;

          const baseBreath =
            Math.sin(
              t * 1.4 +
                i * 0.22
            ) * 0.014;

          const kickZoom =
            kick * 0.22;

          const glowThickness =
            1 +
            kick * 0.12 +
            mid * 0.04;

          ring.scale.set(
            (1 +
              baseBreath +
              kickZoom) *
              glowThickness,

            (1 +
              baseBreath +
              kickZoom) *
              glowThickness,

            1
          );

          const colorShift =
            (Math.sin(
              t * 0.38 +
                i * 0.18
            ) +
              1) /
            2;

          const baseColor =
            cyan
              .clone()
              .lerp(
                magenta,
                colorShift
              );

          const finalColor =
            baseColor.lerp(
              amber,
              kick * 0.18
            );

          ring.material.color.copy(
            finalColor
          );
        }
      );

      stars.forEach((star) => {
        star.position.z +=
          0.025 +
          treble * 0.16 +
          kick * 0.035;

        if (
          star.position.z > 5
        ) {
          star.position.z = -95;

          star.position.x =
            (Math.random() - 0.5) *
            8.5;

          star.position.y =
            (Math.random() - 0.5) *
            5.2;
        }

        star.material.opacity =
          0.1 +
          treble * 0.7;

        star.scale.setScalar(
          1 +
            treble * 2.6 +
            kick * 0.8
        );
      });

      camera.position.x =
        Math.sin(t * 0.24) *
          0.08 +
        mid * 0.08;

      camera.position.y =
        Math.cos(t * 0.2) *
        0.05;

      camera.position.z =
        4 - kick * 0.45;

      camera.fov =
        82 + kick * 8;

      camera.updateProjectionMatrix();

      camera.lookAt(
        0,
        0,
        -20
      );

      renderer.render(
        scene,
        camera
      );
    };

    animate();

    const onResize = () => {
      camera.aspect =
        window.innerWidth /
        window.innerHeight;

      camera.updateProjectionMatrix();

      renderer.setSize(
        window.innerWidth,
        window.innerHeight
      );
    };

    window.addEventListener(
      "resize",
      onResize
    );

    return () => {
      cancelAnimationFrame(
        animationId
      );

      window.removeEventListener(
        "resize",
        onResize
      );

      renderer.dispose();

      if (
        mountRef.current &&
        renderer.domElement
          .parentNode
      ) {
        mountRef.current.removeChild(
          renderer.domElement
        );
      }
    };
  }, [audioContext, analyser]);

  return (
    <div
      ref={mountRef}
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        background: "#02030a",
      }}
    />
  );
}