import { Link } from "react-router-dom";
import "./NotFound.css";
import { useTranslation } from "react-i18next";

function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="not-found-container">
      <div className="not-found-content">
        <h1> {t("not_found.code")}</h1>
        <h2>{t("not_found.title")}</h2>
        <p>{t("not_found.description")}</p>
        <Link to="/">Contacts</Link>
      </div>
    </div>
  );
}

export default NotFound;