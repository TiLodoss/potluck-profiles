import { useState, useMemo, useCallback } from 'react';
import OpenAI from "openai";
import './styles/App.scss';
import './styles/typewriting.scss';
import './styles/prompt.scss';
import { Gift } from './gift';
import tree from './assets/christmas-tree.png';
import deco from './assets/deco.png';
import elfePecheur from './assets/elfe-pecheur.webp';
import elfeGourmand from './assets/elfe-gourmand.webp';
import elfeLicorne from './assets/elfe-licorne.webp';
import { ImageGenerator } from './imageGenerator';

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
            Des portraits uniques créés à partir de simples mots.<br/>
            <span className="smaller-example">Avec un brin de magie.</span>
            <div className="portrait-example">
              <div className="input-wrapper intro-example">
                <input aria-label="Ask us anything" />
                <span id="example-placeholder" className="placeholder example"></span>
              </div>
            </div>
          </div>
          <img src={tree} alt='tree' className="tree" />
          <img src={deco} alt='deco' className="deco" />
        </div>
      </div>
      <div className="images-examples">
        <div className="details">
          Les Elfes du Père Noël personnalisés à votre goût<br/>
          <span>Découvre ta famille comme tu ne l'avais vue.</span>
        </div>
        <div className="images">
          <img src={elfeGourmand} alt='elfeGourmand' className="elfeGourmand" />
          <img src={elfeLicorne} alt='elfeLicorne' className="elfeLicorne" />
          <img src={elfePecheur} alt='elfePecheur' className="elfePecheur" />
        </div>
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
