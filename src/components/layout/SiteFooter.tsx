import { useMessages } from "../../i18n/useLanguage";
import "./SiteFooter.css";

export function SiteFooter() {
  const messages = useMessages();
  return (
    <footer className="site-footer">
      <p>
        © {new Date().getFullYear()}{" "}
        <span className="site-footer__name">{messages.footer.copyrightName}</span>
      </p>
    </footer>
  );
}
