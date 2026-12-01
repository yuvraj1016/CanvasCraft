import BrandMark from "@/components/BrandMark";
import { MousePointer2 } from "lucide-react";

import styles from "./SignInScreen.module.css";

import ThemeSwitcher from "./ThemeSwitcher";

export default function SignInScreen({ action }: { action: () => Promise<void> }) {
  return (
    <main className={styles.page}>
      <header className="flex items-center justify-between gap-4">
        <div className={styles.brand}><BrandMark size={32} /> CanvasCraft</div>
        <ThemeSwitcher />
      </header>
      <div className={styles.layout}>
        <section className={styles.form}>
          <h1>Sign in to your<br /><em>workspace.</em></h1>
          <p>Draw, comment, and collaborate on a shared canvas.</p>
          <form action={action}>
            <button type="submit">Continue with Google <span aria-hidden>↗</span></button>
          </form>
        </section>
        <div className={styles.scene} aria-hidden="true">
          <div className={styles.stack}>
            <div className={styles.base} />
            <div className={styles.grid} />
            <div className={styles.glass}>
              <div className={styles.selection}>
                <div className={styles.ring} />
                <i /><i /><i /><i />
              </div>
              <MousePointer2 className={styles.cursor} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
