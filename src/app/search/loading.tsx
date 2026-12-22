import styles from './results-state.module.css';

export default function SearchLoading() {
  return <main className="results-page"><div className="container">
    <section className={styles.loadingState} role="status" aria-live="polite" aria-busy="true">
      <p className={styles.loadingLabel}>Loading medicine availability</p>
      {[0,1,2].map(item=><div className={styles.skeletonCard} key={item} aria-hidden="true"><span className={styles.skeletonIcon}/><div><span className={styles.skeletonBar}/><span className={`${styles.skeletonBar} ${styles.skeletonShort}`}/><span className={`${styles.skeletonBar} ${styles.skeletonWide}`}/></div><span className={`${styles.skeletonBar} ${styles.skeletonStatus}`}/></div>)}
    </section>
  </div></main>;
}
