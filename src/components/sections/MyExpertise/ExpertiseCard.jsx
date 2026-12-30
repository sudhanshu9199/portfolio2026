import styles from "./MyExpertise.module.scss";

export default function ExpertiseCard({ card, number, isActive, onToggle }) {
  return (
    <div className={styles.card} data-active={isActive}>
      <h3>
        <button
          type="button"
          className={styles.cardHeader}
          aria-expanded={isActive}
          aria-disabled={isActive}
          aria-controls={card.id}
          onClick={onToggle}
        >
          <span className={styles.number}>{number}</span>
          <span className={styles.title}>{card.title}</span>
          <span className={styles.symbol} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12h18M12 3v18" />
              <path d="M5 19 19 5M5 5h14v14" />
            </svg>
          </span>
        </button>
      </h3>
      <div id={card.id} className={styles.details} aria-hidden={!isActive}>
        <div>
          <p>{card.description}</p>
          <p className={styles.tech}>{card.badges.join(" / ")}</p>
        </div>
      </div>
    </div>
  );
}
