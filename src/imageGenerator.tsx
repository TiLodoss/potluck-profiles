import { ReactElement, useCallback, useMemo, useState } from 'react';
import './styles/prompt.scss';
import './styles/gift.scss';
import './styles/typewriting.scss';
import { Gift } from './gift';
import OpenAI from 'openai';
import { ImageGallery } from './imageGallery';

export type GeneratorResult = {
  description: string;
  imageUrl: string;
}

export function ImageGenerator(): ReactElement {
  const [description, setDescription] = useState<string>("");
  const [loadingImage, setLoadingImage] = useState<boolean>(false);
  const [imageUrl, setImageUrl] = useState<string>("");

  const [results, setResults] = useState<GeneratorResult[]>([]);

  const openai = useMemo(() => new OpenAI({
    apiKey: import.meta.env.VITE_OPENAPI_KEY ?? "no key provided",
    dangerouslyAllowBrowser: true,
  }), []);

  const generateImage = useCallback(async () => {
    setLoadingImage(true);
    const finalDescription = description + " comme si c'était un elfe de Noël";
    const image = await openai.images.generate({ prompt: finalDescription, model: "dall-e-3" });
    if (image.data[0]?.url) {
      setImageUrl(image.data[0].url);
    }
    setLoadingImage(false);

  }, [description, openai]);

  const reset = useCallback(() => {
    setResults([...results, { description: description, imageUrl: imageUrl }]);
    setImageUrl("");
    setLoadingImage(false)
    setDescription("");
  }, [description, imageUrl, results]);

  return <div id="prompt-section" className="container image-generator">
    <div className="content">
      {
        loadingImage && <div className="generating">
          <div className="input-wrapper intro-example">
            <input aria-label="Ask us anything" />
            <span id="example-placeholder" className="placeholder example"></span>
          </div>
          <Gift />
        </div>
      }
      {
        (!loadingImage && !imageUrl) && <div className="prompt-container">
          <textarea id="description" className="prompt" placeholder="Décris la personne que tu as pigée de manière humoristique!" onChange={(event) => setDescription(event.target.value)}></textarea>
          <button className="generate" onClick={generateImage}>Générer!</button>
        </div>
      }
      {
        imageUrl && <div className="generation-result">
          <div className="left-content">
            <span className="generated-text">{description}</span>
            <button className="reset" onClick={reset}>Générer une autre image</button>
          </div>
          <img className="generated-image" src={imageUrl} alt="Generated image" />
        </div>
      }
    </div>
    <ImageGallery results={results} />
  </div>;
}