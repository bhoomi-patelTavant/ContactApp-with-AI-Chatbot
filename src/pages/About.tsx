import "./About.css";
import { useSelector } from "react-redux";
import type { RootState } from "../store/reduxStore";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import aiChatbotImg from "../assets/images/chatBotImg.png";
import { Avatar } from "@mui/material";

const About = () => {
  const { t, i18n } = useTranslation();
  const lang = useSelector((state: RootState) => state.Language.value);
  const navigate = useNavigate();

  useEffect(() => {
    i18n.changeLanguage(lang);
  }, [lang]);

  const navigateToSearch = () => {
    navigate("/contacts?focus=true");
  }

  const addContact = () => {
    navigate("/contacts?addContact=true");
  }

  const navigateToProfile = () => {
    navigate("/profile");
  }

  const openChatbot = () => {
    window.dispatchEvent(new Event("open-ai-chatbot"));
  }

  return (
    <div className="about-page main-content">
      <div className="about-card">
        <h1> {t("about.contct_app_title")}</h1>
        <p className="tagline">
          {t("about.contact_app_description")}
        </p>

        <section className="about-section">
          <h2>{t("about.app_title")}</h2>
          <p>
            {t("about.app_description")}
          </p>
        </section>

        <section className="about-section">
          <h2>✨ {t("about.features")}</h2>
          <div className="features">
            <div className="feature-card" onClick={navigateToSearch} style={{ cursor: "pointer" }}>
              <span>🔍</span>
              <h3>{t("about.search_contact_title")}</h3>
              <p>{t("about.search_contact_desc")}</p>
            </div>

            <div className="feature-card" onClick={addContact} style={{ cursor: "pointer" }} >
              <span>➕</span>
              <h3>{t("about.add_contact_title")}</h3>
              <p>{t("about.add_contact_desc")}</p>
            </div>

            <div className="feature-card" aria-disabled="true" onClick={navigateToProfile} style={{ cursor: "pointer" }}>
              <span> <PersonOutlineOutlinedIcon fontSize="large" /> </span>
              <h3>{t("about.view_profile_title")}</h3>
              <div>{t("about.view_profile_description")}</div>
            </div>

            <div
              className="feature-card"
              onClick={openChatbot}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  openChatbot();
                }
              }}
              role="button"
              tabIndex={0}
              style={{ cursor: "pointer" }}
            >
              <span><Avatar
                src={aiChatbotImg || undefined}
                sx={{
                  width: 30,
                  height: 40,
                  margin: "0 auto",
                }}
              /></span>
              <h3>{t("about.ai_chatbot_title")}</h3>
              <p>{t("about.ai_chatbot_description")}</p>
            </div>
          </div>
        </section>

        <section className="about-section">
          <h2>🛠️ {t("about.technologies_used")}</h2>
          <div className="tech-list">
            <span>React.js</span>
            <span>TypeScript</span>
            <span>React Router</span>
            <span>CSS3</span>
            <span>Bootstrap</span>
            <span>Material MUI</span>
            <span>Redux</span>
            <span>zustand</span>
            <span>i18next</span>
            <span>AI Chatbot</span>
            <span>Axios</span>
            <span>Node.js</span>
            <span>Postgres SQL</span>
          </div>
        </section>

        <section className="about-section">
          <h2>🎯 {t("about.our_mission_title")}</h2>
          <p>
            {t("about.our_mission_desc")}
          </p>
        </section>
      </div>
    </div>
  );
};

export default About;