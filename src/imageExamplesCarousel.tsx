import {ReactElement, useState, useCallback, useEffect} from 'react';
import elfePecheur from './assets/elfes/elfe-pecheur.webp';
import elfeGourmand from './assets/elfes/elfe-gourmand.webp';
import elfeLicorne from './assets/elfes/elfe-licorne.webp';
import ninjaGourmand from './assets/ninjas/ninja-gourmand.webp';
import ninjaComedian from './assets/ninjas/ninja-comedian.webp';
import ninjaGamer from './assets/ninjas/ninja-gamer.webp';
import otterGourmand from './assets/otters/otter-gourmand.png';
import otterGamer from './assets/otters/otter-gamer.png';
import otterComedian from './assets/otters/otter-comedian.webp';

export function ImageExamplesCarousel(): ReactElement {
    const [activeTag, setActiveTag] = useState('ninja');
    const [imageExemaples, setImageExamples] = useState([
        {
          name: 'ninjaGourmand',
          src: ninjaGourmand
        },
        {
          name: 'ninjaComedian',
          src: ninjaComedian
        },
        {
          name: 'ninjaGamer',
          src: ninjaGamer
        }
    ]);
    
    const onTagClick = useCallback((tag: string) => {
        switch (tag) {
          case 'ninja':
            setImageExamples([
              {
                name: 'ninjaGourmand',
                src: ninjaGourmand
              },
              {
                name: 'ninjaComedian',
                src: ninjaComedian
              },
              {
                name: 'ninjaGamer',
                src: ninjaGamer
              }
            ]);
            break;
          case 'otter':
            setImageExamples([
              {
                name: 'otterGourmand',
                src: otterGourmand
              },
              {
                name: 'otterGamer',
                src: otterGamer
              },
              {
                name: 'otterComedian',
                src: otterComedian
              }
            ]);
            break;
          case 'elfe':
            setImageExamples([
              {
                name: 'elfePecheur',
                src: elfePecheur
              },
              {
                name: 'elfeGourmand',
                src: elfeGourmand
              },
              {
                name: 'elfeLicorne',
                src: elfeLicorne
              }
            ]);
            break;
        }
      }, []);

      setTimeout(() => {
            let newTag = '';
            switch (activeTag) {
                case 'ninja':
                    newTag = 'otter';
                    break;
                case 'otter':
                    newTag = 'elfe';
                    break;
                default:
                    newTag = 'ninja';
                    break;
            }
            setActiveTag(newTag);
            onTagClick(newTag);
        }, 3000);

      return <div className="carousel">
        <div className="tags">
            <button className={activeTag === 'ninja' ? 'active' : ''}>ninja</button>
            <button className={activeTag === 'otter' ? 'active' : ''}>loutre</button>
            <button className={activeTag === 'elfe' ? 'active' : ''}>elfe</button>
        </div>
        <div className="images">
            {imageExemaples.map((image, index) => <img src={image.src} alt={image.name} key={index} />)}
        </div>
      </div>
}