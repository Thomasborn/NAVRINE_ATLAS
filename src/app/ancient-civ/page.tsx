import React from 'react';
import styles from './ancient-civ.module.css';

export default function AncientCivApp() {
  return (
    <div className={styles.container}>
      <div className={styles.mobileApp}>
        {/* App Header */}
        <header className={styles.header}>
          <div style={{ position: 'absolute', left: '24px', top: '40px', fontSize: '1.2rem' }}>
            ☰
          </div>
          <h1 className={styles.title}>Aethelgard - Empire of the Sun</h1>
          <p className={styles.subtitle}>III Cygnus, 241 CE</p>
          <div className={styles.avatar}>
            👤
          </div>
        </header>

        {/* Scrollable Content */}
        <div className={styles.scrollArea}>
          
          <h2 className={styles.sectionTitle}>Stock Levels</h2>
          
          <div className={styles.glassCard}>
            <div className={styles.stockRow}>
              <div className={styles.iconBox}>🌾</div>
              <div className={styles.stockInfo}>
                <div className={styles.stockHeader}>
                  <span>GRAIN</span>
                  <span className={styles.stockValue}>12,450 Bu / 75% Full</span>
                </div>
                <div className={styles.progressBar}>
                  <div className={styles.progressFill} style={{ width: '75%' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.glassCard}>
            <div className={styles.stockRow}>
              <div className={styles.iconBox}>🧱</div>
              <div className={styles.stockInfo}>
                <div className={styles.stockHeader}>
                  <span>STONE BLOCKS</span>
                  <span className={styles.stockValue}>4,890 Units</span>
                </div>
                <div className={styles.progressBar}>
                  <div className={styles.progressFill} style={{ width: '45%' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.glassCard}>
            <div className={styles.stockRow}>
              <div className={styles.iconBox}>⛏️</div>
              <div className={styles.stockInfo}>
                <div className={styles.stockHeader}>
                  <span>LABORERS</span>
                  <span className={styles.stockValue}>320 Active</span>
                </div>
                <div className={styles.progressBar}>
                  <div className={styles.progressFill} style={{ width: '90%' }}></div>
                </div>
              </div>
            </div>
          </div>

          <h2 className={styles.sectionTitle}>
            Resource Allocation <span>Bar Chart</span>
          </h2>

          <div className={styles.allocationGrid}>
            <div className={styles.allocationCard}>
              <div className={styles.allocationIcon}>🌾</div>
              <span className={styles.allocationName}>Grain</span>
              <span className={styles.allocationValue}>250</span>
              <span className={styles.allocationUnit}>Bu</span>
            </div>
            <div className={styles.allocationCard}>
              <div className={styles.allocationIcon}>🧱</div>
              <span className={styles.allocationName}>Stone</span>
              <span className={styles.allocationValue}>110</span>
              <span className={styles.allocationUnit}>Units</span>
            </div>
            <div className={styles.allocationCard}>
              <div className={styles.allocationIcon}>⛏️</div>
              <span className={styles.allocationName}>Laborers</span>
              <span className={styles.allocationValue}>45</span>
              <span className={styles.allocationUnit}>Active</span>
            </div>
          </div>

          <h2 className={styles.sectionTitle}>Oracle Advisor</h2>

          <div className={`${styles.glassCard} ${styles.oracleCard}`}>
            <div className={styles.oracleHeader}>
              <span className={styles.oracleTitle}>Oracle advisor concept</span>
              <div className={styles.oracleAvatar}>🪬</div>
            </div>
            <p className={styles.oracleText}>
              <span className={styles.oracleStrong}>ORACLE:</span> Harvest is strong, Sire! Construct &apos;Temple of Anu&apos; for favor.
            </p>
            <p className={styles.oraclePrompt}>Sample response</p>

            <span className={styles.micButton} aria-hidden="true">
              🎙️
            </span>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className={styles.navBar} aria-label="Concept navigation preview">
          <span className={`${styles.navItem} ${styles.active}`}>
            <span className={styles.navIcon}>🏛️</span>
            Home
          </span>
          <span className={styles.navItem}>
            <span className={styles.navIcon}>🧮</span>
            Inventory
          </span>
          <span className={styles.navItem}>
            <span className={styles.navIcon}>⛏️</span>
            Labor
          </span>
          <span className={styles.navItem}>
            <span className={styles.navIcon}>🗺️</span>
            Map
          </span>
          <span className={styles.navItem}>
            <span className={styles.navIcon}>👁️</span>
            Oracle
          </span>
        </div>
      </div>
    </div>
  );
}
