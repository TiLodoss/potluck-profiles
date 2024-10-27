import { useState } from 'react';
import OpenAI from "openai";
import './App.css';
import { Gift } from './gift';
import mac from './assets/mac.png';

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
    const finalDescription = description + " en forme d'elfe des bois";
    const image = await openai.images.generate({ prompt: finalDescription, model: "dall-e-3" });
    if (image.data[0]?.url)
      setImageUrl(image.data[0].url);
    setLoadingImage(false);
  }

  
  if (loadingImage) {
    return <Gift />;
  }

  if (imageUrl) {
    return <img src={imageUrl} alt="Generated image" />;
  }
  
  return <div className="container">
    <div className="title">
      <p>Bienvenue sur</p><br/>
      <p className="project-name">Le Miroir aux Mots</p>
    </div>
    <div className="grid-content">
      <div className="info">
        Imagine pouvoir créer un portrait magique d'un membre de ta famille en écrivant simplement quelques mots ! C'est comme avoir un crayon magique qui transforme une description en une image.
      </div>
      <div className="new-prompt">
        {/* <img src={mac} alt="mac" /> */}
        {/* <textarea id="description" className="card__input" placeholder="Décris la personne que tu as pigée de manière humoristique!" onChange={(event) => setDescription(event.target.value)}></textarea>
        <button onClick={generateImage}>Générer!</button> */}
      </div>
      <div className="info">
        Tu peux décrire ses yeux pétillants, ses cheveux blancs comme neige, ou encore son sourire qui illumine la pièce.  
      </div>
    </div>
  </div>;
  
  // return <></>;
  return <div className="card">
    
  </div>;

}

export default App;
