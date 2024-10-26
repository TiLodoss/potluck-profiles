import { useState } from 'react';
import OpenAI from "openai";
import './App.css';
import { Gift } from './gift';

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
    const image = await openai.images.generate({ prompt: description, model: "dall-e-3" });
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
  
  
  return <div className="card">
    <textarea id="description" className="card__input" placeholder="Décris la personne que tu as pigée de manière humoristique!" onChange={(event) => setDescription(event.target.value)}></textarea>
    <button onClick={generateImage}>Générer!</button>
  </div>;

}

export default App;
