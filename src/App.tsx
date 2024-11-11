import { useState, useMemo } from 'react';
import OpenAI from "openai";
import './App.scss';
import { Gift } from './gift';
import Lottie  from 'lottie-react';
import typingAnimation from './assets/typing-animation.json';
import mac from './assets/mac.png';
import wreath from './assets/wreath.png';
import wreath2 from './assets/wreath.webp';

function App() {
  const [description, setDescription] = useState<string>("");
  const [loadingImage, setLoadingImage] = useState<boolean>(false);
  const [imageUrl, setImageUrl] = useState<string>("");

  const openai = new OpenAI({
    apiKey: import.meta.env.VITE_OPENAPI_KEY,
    dangerouslyAllowBrowser: true,
  });

  const generateImage = async () => {
    setLoadingImage(true);
    const finalDescription = description + " comme si c'était un elfe de Noël";
    const image = await openai.images.generate({ prompt: finalDescription, model: "dall-e-3" });
    if (image.data[0]?.url)
      setImageUrl(image.data[0].url);
    setLoadingImage(false);
  }

  const goToPrompt = () => {
    window.location.href = "#prompt";
  };

  const promptContent = useMemo(() => {
    if (loadingImage) {
      return <Gift />;
    }
  
    if (imageUrl) {
      return <img className="generated-image" src={imageUrl} alt="Generated image" />;
    }
    return <>
      <textarea id="description" className="card__input" placeholder="Décris la personne que tu as pigée de manière humoristique!" onChange={(event) => setDescription(event.target.value)}></textarea>
      <Lottie className="animation" animationData={typingAnimation} loop={true} />
      <button onClick={generateImage}>Générer!</button>
    </>;
  }, [loadingImage, imageUrl, typingAnimation, generateImage]);
  
  return <>
    <div className="container intro">
      <div className="grid-content">
        <div className="title">
          <p className="project-name">Le Miroir aux Mots</p>
        </div>
        <div className="examples-container">
          <div className="examples">
            <div className="input-wrapper">
              <input aria-label="Ask us anything" />
              <span className="placeholder"></span>
            </div>
          </div>
          <img src={wreath2} alt='wreath2' className="wreath" />
        </div>
      </div>
    </div>

    <div className="container prompt-section">
      <div className="grid-content">
        <div className="title">
          <p className="project-name">Le Miroir aux Mots</p>
        </div>
        <div className="examples">
          <img src={mac} alt='mac' />
          <div className="input-wrapper">
            <input aria-label="Ask us anything" />
            <span className="placeholder"></span>
          </div>
        </div>
      </div>
    </div>
    </>;
    {/* <div className="intro">
      <div className="info">
        Imagine pouvoir créer un portrait magique d'un membre de ta famille en écrivant simplement quelques mots !
        C'est comme avoir un crayon magique qui transforme une description en une image.
        Tu peux décrire ses yeux pétillants, ses cheveux blancs comme neige, ou encore son sourire qui illumine la pièce.
      </div>
      <div className="info">
        Une fois que tu es satisfait.e de ta description, clique sur le bouton "Générer" pour voir apparaître ton portrait magique.
      </div>
      <button className="arrow-container" onClick={goToPrompt}>
        <img className="arrow" src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0yNCAxMmMwLTYuNjIzLTUuMzc3LTEyLTEyLTEycy0xMiA1LjM3Ny0xMiAxMiA1LjM3NyAxMiAxMiAxMiAxMi01LjM3NyAxMi0xMnptLTEgMGMwLTYuMDcxLTQuOTI5LTExLTExLTExcy0xMSA0LjkyOS0xMSAxMSA0LjkyOSAxMSAxMSAxMSAxMS00LjkyOSAxMS0xMXptLTExLjUgNC44MjhsLTMuNzYzLTQuNjA4LS43MzcuNjc5IDUgNi4xMDEgNS02LjExMi0uNzUzLS42NjYtMy43NDcgNC42MDR2LTExLjgyNmgtMXYxMS44Mjh6Ii8+PC9zdmc+" />
      </button>
    </div>
    
    <div id="prompt" className="new-prompt">
      {promptContent}
    </div>  */}
}

export default App;
