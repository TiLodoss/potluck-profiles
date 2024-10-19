import { useState } from 'react';
import OpenAI from "openai";
import './App.css';
import { Gift } from './gift';

function App() {
  const [description, setDescription] = useState<string>("");
  const [loadingImage, setLoadingImage] = useState<boolean>(false);
  const [imageUrl, setImageUrl] = useState<string>("");

  const openai = new OpenAI({
    apiKey: "sk-proj-pf93GswBtF9fCGpgytT04bPs4d6JW9cJFZizmmobEjE398fhk0Hsv8aXsZ47g0Imotp3eoxkhXT3BlbkFJUWlEAjlAOJdxhKIddpaobedpiQuMBcnYWakXw8wu1CTeDOLR7SmE_nEWuCm9H11GESTyDZQLoA1Q",
    dangerouslyAllowBrowser: true,
  });

  const generateImage = async () => {
    setLoadingImage(true);
    setTimeout(() => {
      setLoadingImage(false);
    }, 3000);
    // const image = await openai.images.generate({ prompt: description });
    // if (image.data[0]?.url)
    //   setImageUrl(image.data[0].url);
    // setLoadingImage(false);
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
