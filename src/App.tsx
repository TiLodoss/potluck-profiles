import { useState } from 'react';
import './App.css';

function App() {
  const [count, setCount] = useState(0)

  return <div className="card">
    <textarea id="description" className="card__input" placeholder="Décris la personne que tu as pigée de manière humoristique!"></textarea>
  </div>;

}

export default App;
