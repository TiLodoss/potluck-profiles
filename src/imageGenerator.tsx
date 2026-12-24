import { ReactElement, useCallback, useMemo, useState } from 'react';
import './styles/prompt.scss';
import './styles/gift.scss';
import './styles/typewriting.scss';
import { Gift } from './gift';
import OpenAI from 'openai';
import { ImageGallery } from './imageGallery';
import { getErrorMessage } from './imageError';

const IMAGE_MODEL = "gpt-image-2.6-sunburst";
// Une image complexe peut prendre jusqu'à 2 minutes
const TIMEOUT_MS = 3 * 60 * 1000;
const API_KEY = import.meta.env.VITE_OPENAPI_KEY ?? "";

export type GeneratorResult = {
  description: string;
  imageUrl: string;
}

export function ImageGenerator(): ReactElement {
  const [description, setDescription] = useState<string>("");
  const [loadingImage, setLoadingImage] = useState<boolean>(false);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  const [results, setResults] = useState<GeneratorResult[]>([]);

  const openai = useMemo(() => new OpenAI({
    apiKey: API_KEY,
    dangerouslyAllowBrowser: true,
    timeout: TIMEOUT_MS,
    // Pas de relance automatique: chaque génération est facturée
    maxRetries: 0,
  }), []);

  const generateImage = useCallback(async () => {
    if (!API_KEY) {
      setErrorMessage("Il manque la clé OpenAI. Ajoute VITE_OPENAPI_KEY dans le fichier .env.");
      return;
    }

    setErrorMessage("");
    setLoadingImage(true);
    try {
      const finalDescription = description + " comme si c'était un elfe de Noël";
      const image = await openai.images.generate({ prompt: finalDescription, model: IMAGE_MODEL, size: "1024x1024" });
      const base64 = image.data?.[0]?.b64_json;
      if (!base64) {
        throw new Error("Réponse d'OpenAI sans image");
      }
      setImageUrl(`data:image/png;base64,${base64}`);
    } catch (error) {
      console.error(error);
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoadingImage(false);
    }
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
          {errorMessage && <p className="error-message" role="alert">{errorMessage}</p>}
          <textarea id="description" className="prompt" value={description} placeholder="Décris la personne que tu as pigée de manière humoristique!" onChange={(event) => setDescription(event.target.value)}></textarea>
          <button className="generate" onClick={generateImage} disabled={!description.trim()}>Générer!</button>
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