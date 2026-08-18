import type { ReactNode } from 'react';
import styles from './Layout.module.css';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <span className={styles.logo} aria-hidden="true">
            R$
          </span>
          <div>
            <h1 className={styles.brand}>Monitor de Gastos</h1>
            <p className={styles.tagline}>Seu controle financeiro pessoal</p>
          </div>
        </div>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}