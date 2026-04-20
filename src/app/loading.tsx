import styles from "./page.module.css";

export default function Loading() {
  return (
    <main className={`${styles.page} ${styles.web}`} data-platform="web">
      <div className={styles.content}>
        <section className={styles.rewardCard}>
          <div className={`${styles.skeleton} ${styles.skeletonTitle}`} />
          <div className={`${styles.skeleton} ${styles.skeletonLine}`} />
          <div className={`${styles.skeleton} ${styles.skeletonButton}`} />
        </section>

        <header className={styles.header}>
          <div className={`${styles.skeleton} ${styles.skeletonHeaderTitle}`} />
          <div className={`${styles.skeleton} ${styles.skeletonBadge}`} />
        </header>

        <div className={styles.chips}>
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className={`${styles.skeleton} ${styles.skeletonChip}`} />
          ))}
        </div>

        <section className={styles.section}>
          <div className={`${styles.skeleton} ${styles.skeletonSectionTitle}`} />
          <div className={styles.cardList}>
            {Array.from({ length: 4 }).map((_, index) => (
              <article key={index} className={styles.card}>
                <div className={`${styles.cardImage} ${styles.skeleton}`} />
                <div className={styles.cardContent}>
                  <div className={styles.cardTopRow}>
                    <div className={`${styles.skeleton} ${styles.skeletonTag}`} />
                    <div className={`${styles.skeleton} ${styles.skeletonTag}`} />
                  </div>
                  <div className={`${styles.skeleton} ${styles.skeletonCardTitle}`} />
                  <div className={`${styles.skeleton} ${styles.skeletonCardDesc}`} />
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
