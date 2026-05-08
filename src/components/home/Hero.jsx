import "./Hero.scss";
import robotImg from "../../assests/robot.png";
import { useNavigate } from "react-router-dom";

const Hero = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate("/chatbot"); // ✅ navigate to Chatbot page
  };

  return (
    <section className="hero">
      {/* Top Left Logo */}
      <div className="hero__logo">ChatBot</div>

      {/* Main Container */}
      <div className="hero__content">
        {/* Left Side */}
        <div className="hero__left">
          <h1>How may I help you today?</h1>
          <button className="hero__btn" onClick={handleGetStarted}>
            Get Started
          </button>
        </div>

        {/* Right Side */}
        <div className="hero__right">
          <img src={robotImg} alt="Chatbot Robot" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
