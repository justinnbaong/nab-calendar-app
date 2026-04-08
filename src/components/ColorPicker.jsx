import { COLORS } from '../store';
import styles from './ColorPicker.module.css';

export default function ColorPicker({ value, onChange }) {
  return (
    <div className={styles.picker}>
      {COLORS.map(c => (
        <div
          key={c}
          className={`${styles.swatch} ${c === value ? styles.selected : ''}`}
          style={{ background: c }}
          onClick={() => onChange(c)}
        />
      ))}
    </div>
  );
}
