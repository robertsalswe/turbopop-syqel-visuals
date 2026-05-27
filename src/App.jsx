import { useRef, useState } from "react";
import TurbopopTunnel from "./TurbopopTunnel.jsx";

export default function App() {
  const audioRef = useRef(null);
  const [audioContext, setAudioContext] = useState(null);
  const [analyser, setAnalyser] = useState(null);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const audio = audioRef.current;

    audio.pause();
    audio.src = URL.createObjectURL(file);
    audio.volume = 1.0;
    audio.muted = false;

    const ctx = new AudioContext();
    await ctx.resume();

    const source = ctx.createMediaElementSource(audio);
    const nextAnalyser = ctx.createAnalyser();

    nextAnalyser.fftSize = 1024;
    nextAnalyser.smoothingTimeConstant = 0.82;

    source.connect(nextAnalyser);
    nextAnalyser.connect(ctx.destination);

    setAudioContext(ctx);
    setAnalyser(nextAnalyser);

    await audio.play();
  };

  return (
    <>
      <TurbopopTunnel audioContext={audioContext} analyser={analyser} />

      <div
        style={{
          position: "fixed",
          zIndex: 10,
          top: 16,
          left: 16,
          padding: "12px",
          background: "rgba(0,0,0,0.65)",
          color: "white",
          borderRadius: "10px",
          fontFamily: "sans-serif",
        }}
      >
        <input type="file" accept="audio/*" onChange={handleFile} />
        <audio
          ref={audioRef}
          controls
          style={{ display: "block", marginTop: 8 }}
        />
      </div>
    </>
  );
}