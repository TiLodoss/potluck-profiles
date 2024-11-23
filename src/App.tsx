import './styles/App.scss';
import './styles/typewriting.scss';
import './styles/prompt.scss';
import tree from './assets/christmas-tree.png';
import deco from './assets/deco.png';
import { ImageGenerator } from './imageGenerator';
import { ImageExamplesCarousel } from './imageExamplesCarousel';

function App() {
  const goToPrompt = () => {
    window.location.href = "#prompt-section";
  };

  return <>
    <div className="container intro">
      <div className="grid-content">
        <div className="title">
          <p className="project-name">
            Voici le<br/>
            <span className="special-title">Miroir</span><br />
            aux Mots
          </p>
        </div>
        <div className="examples-container">
          <div className="examples">
            <div className="text">
              Des portraits uniques créés à partir de simples mots.<br/>
              <span className="smaller-example">Avec un brin de magie.</span>
            </div>
            <ImageExamplesCarousel />
          </div>
          <img src={deco} alt='deco' className="deco" />
        </div>
      </div>
      <div className="images-examples">
        <div className="details">
          Découvre ta famille comme tu ne l'avais vue!<br/>
          <span>Même de simples détails peuvent créer un portrait magique.</span>
        </div>
        <img src={tree} alt='tree' className="tree" />
      </div>
      <div className="lets-go">
        <button className="arrow-container" onClick={goToPrompt}>
          <img className="arrow" src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0yNCAxMmMwLTYuNjIzLTUuMzc3LTEyLTEyLTEycy0xMiA1LjM3Ny0xMiAxMiA1LjM3NyAxMiAxMiAxMiAxMi01LjM3NyAxMi0xMnptLTEgMGMwLTYuMDcxLTQuOTI5LTExLTExLTExcy0xMSA0LjkyOS0xMSAxMSA0LjkyOSAxMSAxMSAxMSAxMS00LjkyOSAxMS0xMXptLTExLjUgNC44MjhsLTMuNzYzLTQuNjA4LS43MzcuNjc5IDUgNi4xMDEgNS02LjExMi0uNzUzLS42NjYtMy43NDcgNC42MDR2LTExLjgyNmgtMXYxMS44Mjh6Ii8+PC9zdmc+" />
        </button>
        <span>
          Pssst! À<br/>
          ton tour! ✨
        </span>
      </div>
    </div>
    <ImageGenerator />
  </>;
}

export default App;
