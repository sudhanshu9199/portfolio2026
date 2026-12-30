import { useEffect, useRef } from "react";
import { createSculpture } from "./sculpture";
import styles from "./MyExpertise.module.scss";

export default function ExpertiseStage({ active, total }) {
  const canvas = useRef(null);
  const sculpture = useRef(null);

  useEffect(() => {
    const scene = createSculpture(canvas.current);
    sculpture.current = scene;
    return () => scene.dispose();
  }, []);

  useEffect(() => {
    sculpture.current.select(active);
  }, [active]);

  return (
    <div className={styles.stage} aria-hidden="true">
      <div className={styles.frame}>
        <canvas ref={canvas} width="600" height="500" />
        <i /><i /><i /><i />
      </div>
      <div className={styles.progress}>
        {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        <div><span style={{ transform: `scaleX(${(active + 1) / total})` }} /></div>
      </div>
    </div>
  );
}
