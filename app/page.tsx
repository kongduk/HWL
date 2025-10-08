import Image from "next/image";
import LoginBtn from "./util/LoginBtn";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
        <LoginBtn />
    </div>
  );
}
