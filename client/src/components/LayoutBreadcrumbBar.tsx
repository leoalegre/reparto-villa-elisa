import { Breadcrumbs } from "./Breadcrumbs";
import styles from "./Layout.module.css";

export function LayoutBreadcrumbBar() {
  return (
    <div className={`${styles.breadcrumbBar} sticky-top-bar`}>
      <Breadcrumbs />
      <div className={styles.breadcrumbTools}>
        <div id="breadcrumb-actions" className="stackInlineSm" />
      </div>
    </div>
  );
}
