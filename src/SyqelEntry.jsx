import TurbopopTunnel from "./TurbopopTunnel.jsx";

export default function SyqelEntry(props) {
  return (
    <TurbopopTunnel
      audioContext={props.audioContext}
      audioSource={props.audioSource}
    />
  );
}