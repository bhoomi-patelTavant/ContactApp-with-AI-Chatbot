import { AIChatbot } from "../AIChatbot/AIChatbot";
import "./Footer.css";

interface FooterProps {
  isLoggedIn: boolean;
}

const Footer = ({ isLoggedIn }: FooterProps) => {
  return (
    <footer className="footer">
      { isLoggedIn && <AIChatbot /> }
      <div className="footer-bottom">
        © {new Date().getFullYear()} Contact Application | Built with ❤️ using React &
        TypeScript
      </div>
    </footer>
  );
};

export default Footer;