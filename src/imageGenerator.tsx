import { ReactElement, useCallback, useMemo, useState } from 'react';
import './styles/prompt.scss';
import './styles/gift.scss';
import { Gift } from './gift';
import OpenAI from 'openai';
import otterGourmand from './assets/otters/otter-gourmand.png';
import otterGamer from './assets/otters/otter-gamer.png';
import otterComedian from './assets/otters/otter-comedian.webp';

export function ImageGenerator(): ReactElement {
  const [description, setDescription] = useState<string>("");
  const [loadingImage, setLoadingImage] = useState<boolean>(false);
  const [imageUrl, setImageUrl] = useState<string>("");

  const openai = useMemo(() => new OpenAI({
    apiKey: import.meta.env.VITE_OPENAPI_KEY,
    dangerouslyAllowBrowser: true,
  }), []);

  const generateImage = useCallback(async () => {
    setLoadingImage(true);
    const finalDescription = description + " comme si c'était un elfe de Noël";
    const image = await openai.images.generate({ prompt: finalDescription, model: "dall-e-3" });
    if (image.data[0]?.url)
      setImageUrl(image.data[0].url);
    setLoadingImage(false);
  }, [description, openai]);

  const promptContent = useMemo(() => {
    if (loadingImage) {
      return <Gift />;
    }

    if (imageUrl) {
      return <img className="generated-image" src={imageUrl} alt="Generated image" />;
    }
    return <>
      <div className="prompt-container">
        <textarea id="description" className="prompt" placeholder="Décris la personne que tu as pigée de manière humoristique!" onChange={(event) => setDescription(event.target.value)}></textarea>
        <button className="generate" onClick={generateImage}>Générer!</button>
      </div>
    </>;
  }, [loadingImage, imageUrl, generateImage]);

  return <div id="prompt-section"  className="container image-generator">
    <div className="content">
      <div className="prompt-container">
        <textarea id="description" className="prompt" placeholder="Décris la personne que tu as pigée de manière humoristique!" onChange={(event) => setDescription(event.target.value)}></textarea>
        <button className="generate" onClick={generateImage}>Générer!</button>
      </div>
      <Gift />
    </div>
    <div className="image-gallery">
        <img src={otterGourmand} alt="otterGourmand" />
        <img src={otterGamer} alt="otterGamer" />
        <img src={otterComedian} alt="otterComedian" />
    </div>
  </div>;
}