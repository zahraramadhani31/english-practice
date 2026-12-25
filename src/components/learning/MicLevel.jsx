// Garis yang bergerak mengikuti suara asli dari mikrofon, supaya pengguna tahu suaranya masuk.
import { useEffect, useRef } from 'react';
import Icon from '../common/Icon.jsx';

export default function MicLevel({ level }) {
  const barRef = useRef(null);
  useEffect(() => {
    let frame;
    const draw = () => {
      barRef.current.style.transform = `scaleX(${level.read()})`;
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [level]);
  return <div className="mic-level" aria-hidden="true"><Icon name="speaking" /><span className="mic-level__track"><span ref={barRef} /></span></div>;
}
